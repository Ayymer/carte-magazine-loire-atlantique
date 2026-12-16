import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import type { Article, MarkerIconKind } from '../data/articles';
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
import { COMMUNES_44, type CommuneGeo } from '../data/communes44Geo';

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
const MAX_ZOOM = 4.2;

// Key reference cities always shown cleanly at 1x zoom
const MAJOR_CITY_CODES = new Set([
  '44109', // Nantes
  '44184', // Saint-Nazaire
  '44036', // Châteaubriant
  '44003', // Ancenis-Saint-Géréon
  '44131', // Pornic
  '44043', // Clisson
  '44069', // Guérande
  '44015', // Blain
  '44087', // Machecoul-Saint-Même
  '44125', // Piriac-sur-Mer
  '44149', // Saffré
  '44027', // Casson
]);

/** Crisp vector glyph paths (centered in 24x24 viewBox, translated to -12,-12) for 0ms-lag SVG markers */
const renderMarkerGlyph = (kind: MarkerIconKind) => {
  switch (kind) {
    case 'bike':
      return (
        <g strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="-5.5" cy="3.5" r="3" />
          <circle cx="5.5" cy="3.5" r="3" />
          <path d="M-5.5 3.5 L-1 -2.5 L4.5 -2.5 L5.5 3.5 M-1 -2.5 L0.5 3.5 M2.5 -5.5 L5 -5.5 L4.5 -2.5" />
        </g>
      );
    case 'heart':
      return (
        <path
          d="M0 5.6 C-3.8 2.8 -6.2 0.5 -6.2 -2.2 A3.3 3.3 0 0 1 0 -3.9 A3.3 3.3 0 0 1 6.2 -2.2 C6.2 0.5 3.8 2.8 0 5.6 Z"
          strokeWidth="1.8"
          strokeLinejoin="round"
          fill="none"
        />
      );
    case 'bird':
      return (
        <g strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-6 4 C-3 1, -1 -4, 3.5 -4.5 C5 -4.6, 6 -3.5, 6 -2 C6 1, 2.5 4.5, -3.5 5.5 Z" />
          <path d="M5.5 -2.8 L7.5 -2.5" />
          <circle cx="3.2" cy="-2.2" r="0.6" fill="currentColor" stroke="none" />
        </g>
      );
    case 'trees':
      return (
        <g strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M0 -6.2 L-4.8 1.5 H4.8 Z" />
          <path d="M0 -2.2 L-5.6 4.2 H5.6 Z" />
          <path d="M0 4.2 V6.8" />
        </g>
      );
    case 'waves':
      return (
        <g strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-6.5 -2.2 Q-3.2 -5 0 -2.2 T6.5 -2.2" />
          <path d="M-6.5 2.5 Q-3.2 -0.3 0 2.5 T6.5 2.5" />
        </g>
      );
    case 'utensils':
      return (
        <g strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-3.5 -5.8 V-0.5 M-5.5 -5.8 V-1.5 C-5.5 0 -1.5 0 -1.5 -1.5 V-5.8 M-3.5 -0.5 V6" />
          <path d="M3.8 -5.8 V6 M3.8 -5.8 C5.8 -4.5 5.8 -1 3.8 0" />
        </g>
      );
    case 'school':
      return (
        <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-6.5 -1.2 L0 -5 L6.5 -1.2 L0 2.6 Z" />
          <path d="M-4 0.4 V4.5 C-2 5.8 2 5.8 4 4.5 V0.4" />
        </g>
      );
    case 'home':
      return (
        <g strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-6 -0.5 L0 -5.8 L6 -0.5" />
          <path d="M-4.4 -1.5 V5.5 H4.4 V-1.5" />
        </g>
      );
    case 'coins':
      return (
        <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="-1.5" cy="-1.2" r="4.2" />
          <path d="M2.8 -1.5 A4.2 4.2 0 1 1 -1.5 3.2" />
        </g>
      );
    case 'sprout':
      return (
        <g strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M0 6 V-1.5" />
          <path d="M0 0.5 C0 -3.5 3.5 -5.5 6 -5 C6 -1.5 3.5 0.8 0 0.5 Z" />
          <path d="M0 2 C0 -1.5 -3.2 -3.2 -5.5 -2.6 C-5.5 0.5 -3.2 2.4 0 2 Z" />
        </g>
      );
    case 'camera':
      return (
        <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <rect x="-6.2" y="-3.2" width="12.4" height="8.6" rx="2" />
          <path d="M-2.5 -3.2 L-1.5 -5.2 H1.5 L2.5 -3.2" />
          <circle cx="0" cy="1.1" r="2.2" />
        </g>
      );
    case 'landmark':
    default:
      return (
        <g strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-6 -2 L0 -5.8 L6 -2 Z" />
          <path d="M-4.2 -2 V4 M0 -2 V4 M4.2 -2 V4 M-6.2 4.5 H6.2" />
        </g>
      );
  }
};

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
  const [hoveredCommune, setHoveredCommune] = useState<CommuneGeo | null>(null);
  const [showCommunesLayer, setShowCommunesLayer] = useState(true);
  const [showCityLabels, setShowCityLabels] = useState(true);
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

  const baseScale = useMemo(() => {
    return Math.min(size.width / 900, size.height / 760);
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

  // Smooth mouse-wheel / trackpad zoom anchored cleanly toward cursor
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;

      const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
      setZoom((prevZoom) => {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(3))));
        if (nextZoom === prevZoom) return prevZoom;

        const ratio = nextZoom / prevZoom;
        const dxFromCenter = cursorX - size.width / 2;
        const dyFromCenter = cursorY - size.height / 2;

        setPan((prevPan) => {
          if (nextZoom <= 1.01) return { x: 0, y: 0 };
          const nx = dxFromCenter - (dxFromCenter - prevPan.x) * ratio;
          const ny = dyFromCenter - (dyFromCenter - prevPan.y) * ratio;
          const maxX = size.width * 0.65 * nextZoom;
          const maxY = size.height * 0.65 * nextZoom;
          return {
            x: Math.max(-maxX, Math.min(maxX, nx)),
            y: Math.max(-maxY, Math.min(maxY, ny)),
          };
        });

        return nextZoom;
      });
    },
    [size.width, size.height]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  // Dynamic km scale bar matching assets/map-loire-atlantique-reference.png
  const scaleBar = useMemo(() => {
    const targetKm = zoom >= 3.0 ? 5 : zoom >= 1.9 ? 10 : zoom >= 1.25 ? 20 : 50;
    const pxWidth = (MAP_VIEWBOX.pxFor50Km / 50) * targetKm * scale;
    const clampedPx = Math.max(64, Math.min(180, pxWidth));
    return { km: targetKm, width: clampedPx };
  }, [zoom, scale]);

  const handleZoomIn = () => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z * 1.35).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Number((z / 1.35).toFixed(2)));
      if (next <= 1.02) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Smooth 0ms-lag pointer panning
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [data-map-hud="true"]')) {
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
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    const maxPanX = size.width * 0.65 * zoom;
    const maxPanY = size.height * 0.65 * zoom;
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
      // ignore
    }
  };

  // Compute exact SVG positions for article markers (with subtle radial spread ONLY if 2 articles share identical coords)
  const markers = useMemo(() => {
    return articles.map((article) => {
      const pt = projectCoord(article.coordinates.lon, article.coordinates.lat);
      return { article, sx: pt.x, sy: pt.y };
    });
  }, [articles]);

  // Active article commune INSEE code (highlighted directly on the 207-commune layer!)
  const activeArticleCommuneCode = useMemo(() => {
    const id = hoveredArticleId ?? selectedPinArticleId;
    if (!id) return null;
    return articles.find((a) => a.id === id)?.communeCode ?? null;
  }, [articles, hoveredArticleId, selectedPinArticleId]);

  // Progressive city labels based on zoom level (precise city discovery!)
  const visibleCityLabels = useMemo(() => {
    if (!showCityLabels) return [];
    if (zoom >= 2.25) {
      return COMMUNES_44;
    }
    if (zoom >= 1.5) {
      return COMMUNES_44.filter((c) => c.population >= 5500 || MAJOR_CITY_CODES.has(c.code));
    }
    return COMMUNES_44.filter((c) => MAJOR_CITY_CODES.has(c.code));
  }, [showCityLabels, zoom]);

  // Inverse scale so SVG icon markers stay razor-sharp & constant pixel size with 0ms lag!
  const invScale = 1 / scale;

  const selectedMarker = useMemo(
    () => markers.find((m) => m.article.id === selectedPinArticleId) ?? null,
    [markers, selectedPinArticleId]
  );

  const hoveredMarker = useMemo(
    () =>
      hoveredArticleId && hoveredArticleId !== selectedPinArticleId
        ? markers.find((m) => m.article.id === hoveredArticleId) ?? null
        : null,
    [markers, hoveredArticleId, selectedPinArticleId]
  );

  // Popover position for selected pin (computed directly, zero CSS transition on left/top)
  const popoverStyle = useMemo(() => {
    if (!selectedMarker) return null;
    const px = svgToPx(selectedMarker.sx, selectedMarker.sy);
    const cardW = 280;
    const cardH = 260;
    const pad = 12;
    let left = px.x - cardW / 2;
    left = Math.max(pad, Math.min(size.width - cardW - pad, left));
    const preferAbove = px.y > cardH + 34;
    let top = preferAbove ? px.y - cardH - 22 : px.y + 24;
    top = Math.max(pad, Math.min(size.height - cardH - pad, top));
    return { left, top, width: cardW };
  }, [selectedMarker, svgToPx, size.width, size.height]);

  const hoverTooltipPos = useMemo(() => {
    if (!hoveredMarker) return null;
    return svgToPx(hoveredMarker.sx, hoveredMarker.sy);
  }, [hoveredMarker, svgToPx]);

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
      aria-label="Carte interactive détaillée de la Loire-Atlantique et de ses 207 communes"
    >
      {/* Unified Cartographic SVG: Neighbors + 6 Délégations + 207 Communes + Hydrography + 0ms-Lag SVG Icon Markers */}
      <svg
        viewBox={`${viewBox.vx} ${viewBox.vy} ${viewBox.vw} ${viewBox.vh}`}
        className="block h-full w-full"
        role="img"
        aria-label="Carte de la Loire-Atlantique, ses 6 délégations et ses 207 communes"
        onClick={() => {
          if (!dragRef.current.moved) {
            onSelectPin(null);
          }
        }}
      >
        <defs>
          <pattern id="marsh-pattern" width="8" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M1 4 H4 M5 7 H7.5 M2 1.5 H3.5"
              stroke="#7B9A85"
              strokeWidth="0.7"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
          </pattern>
          <filter id="pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="1.8" stdDeviation="2.1" floodColor="#14261C" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Ocean / Water background */}
        <rect
          x={viewBox.vx - 500}
          y={viewBox.vy - 500}
          width={viewBox.vw + 1000}
          height={viewBox.vh + 1000}
          fill="#DCECE2"
        />

        {/* Neighboring departments (#CDE2CC) */}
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

        {/* Base 6 Délégations Territoriales */}
        <g>
          {DELEGATIONS.map((del) => {
            const isActive = selectedDelegation === del.id;
            const fill = isActive ? '#D7E9DC' : '#F2F7F3';
            return (
              <path
                key={del.id}
                d={del.path}
                fill={fill}
                fillOpacity={selectedDelegation && !isActive ? 0.86 : 1}
                stroke={isActive ? '#1F5A38' : '#7B9A85'}
                strokeWidth={(isActive ? 1.8 : 1.15) / zoom}
                strokeLinejoin="round"
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  onSelectPin(null);
                  onSelectDelegation(isActive ? null : del.id);
                }}
              />
            );
          })}
        </g>

        {/* Precision Layer: All 207 Official Communes of Loire-Atlantique */}
        {showCommunesLayer && (
          <g>
            {COMMUNES_44.map((commune) => {
              const isArticleCommune = activeArticleCommuneCode === commune.code;
              const isHovered = hoveredCommune?.code === commune.code;
              const isInSelectedDel = !selectedDelegation || commune.delegationId === selectedDelegation;

              let fill = 'transparent';
              if (isArticleCommune) fill = '#C2DEC8';
              else if (isHovered) fill = '#DCECE0';

              const strokeOpacity = isArticleCommune || isHovered ? 0.9 : zoom >= 1.5 ? 0.52 : 0.28;

              return (
                <path
                  key={commune.code}
                  d={commune.path}
                  fill={fill}
                  fillOpacity={isInSelectedDel ? 0.9 : 0.45}
                  stroke={isArticleCommune || isHovered ? '#1F5A38' : '#7B9A85'}
                  strokeOpacity={strokeOpacity}
                  strokeWidth={(isArticleCommune || isHovered ? 1.3 : 0.65) / zoom}
                  strokeLinejoin="round"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredCommune(commune)}
                  onMouseLeave={() =>
                    setHoveredCommune((prev) => (prev?.code === commune.code ? null : prev))
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.moved) return;
                    // If this commune has an article in the current list, select it; otherwise filter its délégation
                    const matchingArt = articles.find((a) => a.communeCode === commune.code);
                    if (matchingArt) {
                      onSelectPin(matchingArt.id);
                    } else {
                      onSelectPin(null);
                      onSelectDelegation(
                        selectedDelegation === commune.delegationId ? null : commune.delegationId
                      );
                    }
                  }}
                />
              );
            })}
          </g>
        )}

        {/* Water Features: Brière marshes, Lac de Grand-Lieu, Rivers, Loire Estuary */}
        <g pointerEvents="none" aria-hidden="true">
          <path
            d={WATER_FEATURES.briere}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.8 / zoom}
            strokeOpacity="0.65"
          />
          <path d={WATER_FEATURES.briere} fill="url(#marsh-pattern)" opacity="0.85" />

          <path
            d={WATER_FEATURES.grandLieu}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.85 / zoom}
            strokeOpacity="0.85"
          />

          {RIVERS.map((river) => (
            <path
              key={river.id}
              d={river.path}
              fill="none"
              stroke={river.major ? '#B6D5C4' : '#9DC1AC'}
              strokeWidth={(river.major ? 4.0 : 1.35) / zoom}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={river.major ? 0.95 : 0.7}
            />
          ))}
          {RIVERS.filter((r) => r.major).map((river) => (
            <path
              key={`${river.id}-inner`}
              d={river.path}
              fill="none"
              stroke="#DCECE2"
              strokeWidth={2.0 / zoom}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          <path
            d={WATER_FEATURES.loireEstuary}
            fill="#DCECE2"
            stroke="#8FB39B"
            strokeWidth={0.75 / zoom}
            strokeOpacity="0.7"
          />
        </g>

        {/* Crisp 6 Délégations internal borders on top of communes */}
        <g pointerEvents="none" aria-hidden="true">
          {DELEGATIONS.map((del) => {
            const isActive = selectedDelegation === del.id;
            return (
              <path
                key={`border-${del.id}`}
                d={del.path}
                fill="none"
                stroke={isActive ? '#1F5A38' : '#6A8B75'}
                strokeOpacity={isActive ? 0.95 : 0.72}
                strokeWidth={(isActive ? 1.85 : 1.15) / zoom}
                strokeLinejoin="round"
              />
            );
          })}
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

        {/* Progressive City Dots & Names (Crisp precision cartographic typography) */}
        {showCityLabels && (
          <g pointerEvents="none" aria-hidden="true">
            {visibleCityLabels.map((c) => {
              const isMajor = c.population >= 25000 || c.code === '44036' || c.code === '44003';
              const isHighlighted =
                hoveredCommune?.code === c.code || activeArticleCommuneCode === c.code;
              const fontSize = (isMajor ? 10.5 : zoom >= 2.2 ? 9.5 : 9) * invScale;
              const dotR = (isMajor ? 2.4 : 1.7) * invScale;
              return (
                <g key={`city-${c.code}`} transform={`translate(${c.cx}, ${c.cy})`}>
                  <circle
                    r={dotR}
                    fill={isHighlighted ? '#1F5A38' : '#4B6355'}
                    fillOpacity={isHighlighted ? 0.95 : 0.58}
                    stroke="#F2F7F3"
                    strokeWidth={0.9 * invScale}
                  />
                  <text
                    y={-4.5 * invScale}
                    textAnchor="middle"
                    fill={isHighlighted ? '#14261C' : '#334C3D'}
                    fillOpacity={isHighlighted ? 1 : isMajor ? 0.85 : 0.72}
                    fontSize={fontSize}
                    fontWeight={isHighlighted || isMajor ? 600 : 500}
                    paintOrder="stroke"
                    stroke="#F2F7F3"
                    strokeWidth={2.6 * invScale}
                    strokeLinejoin="round"
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}

            {/* Atlantic Ocean water label */}
            <text
              x={145}
              y={530}
              textAnchor="middle"
              fill="#4B6355"
              fillOpacity="0.48"
              fontSize={10 * invScale}
              fontStyle="italic"
              letterSpacing={1.4 * invScale}
            >
              Océan Atlantique
            </text>
          </g>
        )}

        {/* ZERO-LAG SVG ICON MARKERS (locked 1:1 in SVG space — 0ms pan/zoom delay!) */}
        <g>
          {markers
            .slice()
            .sort((a, b) => {
              const score = (id: string, flagship: boolean) =>
                id === selectedPinArticleId ? 3 : id === hoveredArticleId ? 2 : flagship ? 1 : 0;
              return (
                score(a.article.id, a.article.isFlagship) -
                score(b.article.id, b.article.isFlagship)
              );
            })
            .map(({ article, sx, sy }) => {
              const isSelected = selectedPinArticleId === article.id;
              const isHovered = hoveredArticleId === article.id;
              const isActive = isSelected || isHovered;
              const radius = isActive ? 15.5 : article.isFlagship ? 14 : 12.5;

              return (
                <g
                  key={article.id}
                  data-map-pin={article.id}
                  data-article-commune={article.commune}
                  role="button"
                  tabIndex={0}
                  aria-label={`${article.commune} : ${article.title}`}
                  aria-pressed={isSelected}
                  transform={`translate(${sx}, ${sy}) scale(${invScale})`}
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => onHoverArticle(article.id)}
                  onMouseLeave={() => onHoverArticle(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.moved) return;
                    onSelectPin(isSelected ? null : article.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPin(isSelected ? null : article.id);
                    }
                  }}
                >
                  {/* Subtle pulse halo on active or flagship marker */}
                  {isActive && <circle r={radius + 5} fill="#1F5A38" fillOpacity="0.18" />}

                  {/* Pin circle */}
                  <circle
                    r={radius}
                    fill={isActive ? '#1F5A38' : '#FFFFFF'}
                    stroke={isActive ? '#FFFFFF' : article.isFlagship ? '#1F5A38' : '#2C5E3B'}
                    strokeWidth={isActive ? 2.4 : article.isFlagship ? 2.2 : 1.5}
                    filter="url(#pin-shadow)"
                  />

                  {/* Crisp SVG category glyph */}
                  <g
                    color={isActive ? '#FFFFFF' : '#1F5A38'}
                    stroke={isActive ? '#FFFFFF' : '#1F5A38'}
                    transform={isActive ? 'scale(1.06)' : 'scale(0.92)'}
                  >
                    {renderMarkerGlyph(article.markerIcon)}
                  </g>

                  {/* Tiny flagship dot indicator on top-right of the 3 Parcours 10 min pins */}
                  {article.isFlagship && !isActive && (
                    <circle
                      cx="9.5"
                      cy="-9.5"
                      r="3.2"
                      fill="#1F5A38"
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                    />
                  )}
                </g>
              );
            })}
        </g>
      </svg>

      {/* Instant Floating Hover Tooltip (zero CSS position transition = 0ms lag!) */}
      {hoveredMarker && hoverTooltipPos && !isDragging && (
        <div
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[calc(100%+20px)] whitespace-nowrap rounded-[8px] border border-[#DDE7DF] bg-[#14261C]/95 px-2.5 py-1 text-[11.5px] text-white shadow-md"
          style={{
            left: `${hoverTooltipPos.x}px`,
            top: `${hoverTooltipPos.y}px`,
          }}
        >
          <span className="font-semibold">{hoveredMarker.article.commune}</span>
          <span className="mx-1.5 opacity-55">·</span>
          <span className="opacity-90">
            {hoveredMarker.article.title.length > 36
              ? `${hoveredMarker.article.title.slice(0, 36)}…`
              : hoveredMarker.article.title}
          </span>
        </div>
      )}

      {/* Selected Pin Floating Mini-Card Popover with REAL Magazine Photo */}
      {selectedMarker && popoverStyle && (
        <div
          data-map-hud="true"
          role="dialog"
          aria-label={`Aperçu : ${selectedMarker.article.title}`}
          style={{
            left: `${popoverStyle.left}px`,
            top: `${popoverStyle.top}px`,
            width: `${popoverStyle.width}px`,
          }}
          onClick={(e) => e.stopPropagation()}
          className="animate-popover pointer-events-auto absolute z-40 overflow-hidden rounded-[12px] border border-[#DDE7DF] bg-white shadow-[0_18px_46px_rgba(20,38,28,0.22)]"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F2F7F3]">
            <img
              src={selectedMarker.article.imageUrl}
              alt={selectedMarker.article.title}
              className={`h-full w-full object-cover ${selectedMarker.article.imagePosition ?? 'object-center'}`}
            />
            <span className="absolute left-2.5 top-2.5 rounded-[6px] bg-[#14261C]/78 px-2 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-xs">
              {selectedMarker.article.rubrique} · {selectedMarker.article.pageRef}
            </span>
            <button
              type="button"
              onClick={() => onSelectPin(null)}
              aria-label="Fermer l'aperçu"
              className="focus-ring absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-[#14261C] shadow-xs hover:bg-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate font-semibold text-[#1F5A38]">
                {selectedMarker.article.commune}
              </span>
              <span className="shrink-0 text-[#4B6355]">
                {selectedMarker.article.readingMinutes} min · Audio
              </span>
            </div>

            <h3 className="font-editorial line-clamp-2 text-[16px] leading-[1.24] font-semibold text-[#14261C]">
              {selectedMarker.article.title}
            </h3>

            <button
              type="button"
              onClick={() => onOpenArticle(selectedMarker.article)}
              className="focus-ring mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#1F5A38] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#164229]"
            >
              Lire l’article
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top-Left Live Commune / Délégation HUD Readout */}
      <div
        data-map-hud="true"
        className="pointer-events-auto absolute left-3 top-3 z-20 flex max-w-[calc(100%-70px)] flex-wrap items-center gap-1.5"
      >
        {hoveredCommune ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white/96 px-3 py-1 text-[11.5px] text-[#14261C] shadow-[0_2px_10px_rgba(20,38,28,0.1)] backdrop-blur-xs">
            <MapPin className="h-3 w-3 shrink-0 text-[#1F5A38]" />
            <span className="font-semibold">{hoveredCommune.name}</span>
            <span className="font-mono-pond text-[10.5px] text-[#4B6355]">
              {hoveredCommune.postalCode}
            </span>
            <span className="hidden text-[#4B6355] sm:inline">
              · {hoveredCommune.population.toLocaleString('fr-FR')} hab.
            </span>
          </div>
        ) : activeDelegationObj ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1F5A38]/25 bg-white/95 px-3 py-1 text-[11.5px] font-semibold text-[#1F5A38] shadow-[0_2px_10px_rgba(20,38,28,0.1)] backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-[#1F5A38]" />
            <span>{activeDelegationObj.name}</span>
            <button
              type="button"
              onClick={() => onSelectDelegation(null)}
              aria-label="Afficher toute la Loire-Atlantique"
              className="ml-0.5 rounded-full p-0.5 text-[#4B6355] hover:bg-[#E8F3EB] hover:text-[#1F5A38]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white/92 px-3 py-1 text-[11.5px] font-medium text-[#4B6355] shadow-[0_2px_10px_rgba(20,38,28,0.08)] backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2C5E3B]" />
            <span className="truncate">207 communes · Zoomez pour explorer chaque ville</span>
          </div>
        )}
      </div>

      {/* Top-Right Zoom, Reset & Detail Layer Controls */}
      <div
        data-map-hud="true"
        className="pointer-events-auto absolute right-3 top-3 z-20 flex flex-col gap-2"
      >
        <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDE7DF] bg-white/95 shadow-[0_4px_14px_rgba(20,38,28,0.12)] backdrop-blur-xs">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoomer sur la carte"
            className="focus-ring flex h-8 w-8 items-center justify-center text-[#14261C] hover:bg-[#F7FAF8] hover:text-[#1F5A38] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <span className="h-px w-full bg-[#DDE7DF]" />
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Dézoomer la carte"
            className="focus-ring flex h-8 w-8 items-center justify-center text-[#14261C] hover:bg-[#F7FAF8] hover:text-[#1F5A38] disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          {(zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
            <>
              <span className="h-px w-full bg-[#DDE7DF]" />
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Réinitialiser la vue"
                title="Réinitialiser la vue"
                className="focus-ring flex h-8 w-8 items-center justify-center text-[#1F5A38] hover:bg-[#E8F3EB]"
              >
                <LocateFixed className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Toggle 207 Communes & City Names Layer */}
        <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#DDE7DF] bg-white/95 shadow-[0_4px_14px_rgba(20,38,28,0.12)] backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setShowCommunesLayer((v) => !v)}
            aria-pressed={showCommunesLayer}
            title={showCommunesLayer ? 'Masquer les contours des 207 communes' : 'Afficher les 207 communes'}
            className={`focus-ring flex h-8 w-8 items-center justify-center transition-colors ${
              showCommunesLayer
                ? 'bg-[#E8F3EB] text-[#1F5A38]'
                : 'text-[#4B6355] hover:bg-[#F7FAF8]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <span className="h-px w-full bg-[#DDE7DF]" />
          <button
            type="button"
            onClick={() => setShowCityLabels((v) => !v)}
            aria-pressed={showCityLabels}
            title={showCityLabels ? 'Masquer les noms de villes' : 'Afficher les noms de villes'}
            className={`focus-ring flex h-8 w-8 items-center justify-center text-[10.5px] font-bold transition-colors ${
              showCityLabels
                ? 'bg-[#E8F3EB] text-[#1F5A38]'
                : 'text-[#4B6355] hover:bg-[#F7FAF8]'
            }`}
          >
            Aa
          </button>
        </div>
      </div>

      {/* Bottom-Left Minimalist km Scale Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-3.5 z-10 rounded-[7px] bg-[#DCECE2]/85 px-2 py-1 backdrop-blur-[2px]"
      >
        <div
          className="mb-0.5 flex items-center justify-between text-[9.5px] font-semibold tracking-tight text-[#14261C]"
          style={{ width: `${scaleBar.width}px` }}
        >
          <span>0</span>
          <span className="text-[9px] font-medium text-[#4B6355]">(km)</span>
          <span>{scaleBar.km}</span>
        </div>
        <div
          className="flex h-[5px] overflow-hidden border border-[#14261C] bg-white"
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
