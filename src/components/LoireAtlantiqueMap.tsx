import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layers, LocateFixed, MapPin, Minus, Plus, X } from 'lucide-react';
import type { CorpusArticle } from '../data/corpus';
import {
  DELEGATIONS,
  MAP_VIEWBOX,
  NEIGHBOR_DEPARTMENTS,
  RIVERS,
  WATER_FEATURES,
  type DelegationId,
} from '../data/loireAtlantiqueGeo';
import { COMMUNES_44, type CommuneGeo } from '../data/communes44Geo';

interface LoireAtlantiqueMapProps {
  articles: CorpusArticle[];
  hoveredArticle: CorpusArticle | null;
  selectedCommuneCode: string | null;
  selectedDelegation: DelegationId | null;
  onSelectCommune: (code: string | null) => void;
  onSelectDelegation: (id: DelegationId | null) => void;
  onOpenArticle: (article: CorpusArticle) => void;
}

const DEFAULT_CENTER = { x: 486, y: 428 };
const MIN_ZOOM = 0.88;
const MAX_ZOOM = 4.4;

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
]);

const COMMUNE_BY_CODE = new Map<string, CommuneGeo>(
  COMMUNES_44.map((c) => [c.code, c])
);

function getDensityFill(count: number): string {
  if (count === 0) return '#F7FAF8';
  if (count <= 2) return '#E1F1E6';
  if (count <= 6) return '#C0E2CB';
  if (count <= 18) return '#89C59F';
  if (count <= 50) return '#4D9B6C';
  return '#246C43';
}

export const LoireAtlantiqueMap: React.FC<LoireAtlantiqueMapProps> = ({
  articles,
  hoveredArticle,
  selectedCommuneCode,
  selectedDelegation,
  onSelectCommune,
  onSelectDelegation,
  onOpenArticle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 720, height: 700 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredCommune, setHoveredCommune] = useState<CommuneGeo | null>(null);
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

  // Index filtered articles by EVERY commune they mention (single + multi-commune!)
  const { communeCounts, communeArticles, multiMentionCounts, coveredCount } = useMemo(() => {
    const counts = new Map<string, number>();
    const multiCounts = new Map<string, number>();
    const mapArts = new Map<string, CorpusArticle[]>();
    for (const art of articles) {
      for (const code of art.communeCodes) {
        counts.set(code, (counts.get(code) ?? 0) + 1);
        if (art.isMultiCommune) {
          multiCounts.set(code, (multiCounts.get(code) ?? 0) + 1);
        }
        const list = mapArts.get(code);
        if (list) list.push(art);
        else mapArts.set(code, [art]);
      }
    }
    return {
      communeCounts: counts,
      communeArticles: mapArts,
      multiMentionCounts: multiCounts,
      coveredCount: counts.size,
    };
  }, [articles]);

  // Active multi-commune highlight set from hovered article
  const hoveredArticleCodes = useMemo(
    () => new Set(hoveredArticle?.communeCodes ?? []),
    [hoveredArticle]
  );

  // Curved connecting arcs for multi-commune hovered articles
  const multiArcs = useMemo(() => {
    if (!hoveredArticle || hoveredArticle.communeCodes.length < 2) return [];
    const primary = COMMUNE_BY_CODE.get(hoveredArticle.primaryCommuneCode);
    if (!primary) return [];
    return hoveredArticle.communeCodes
      .slice(1)
      .map((code) => {
        const target = COMMUNE_BY_CODE.get(code);
        if (!target) return null;
        const mx = (primary.cx + target.cx) / 2;
        const my = (primary.cy + target.cy) / 2;
        const dx = target.cx - primary.cx;
        const dy = target.cy - primary.cy;
        const dist = Math.hypot(dx, dy) || 1;
        // Subtle curve perpendicular to segment
        const bend = Math.min(34, dist * 0.16);
        const cx = mx - (dy / dist) * bend;
        const cy = my + (dx / dist) * bend;
        return {
          code,
          name: target.name,
          d: `M${primary.cx.toFixed(1)},${primary.cy.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${target.cx.toFixed(1)},${target.cy.toFixed(1)}`,
          tx: target.cx,
          ty: target.cy,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [hoveredArticle]);

  // Compute SVG viewBox
  const viewBox = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    const baseW = MAP_VIEWBOX.width / zoom;
    const baseH = MAP_VIEWBOX.height / zoom;
    let vbW = baseW;
    let vbH = baseH;
    if (aspect > baseW / baseH) {
      vbW = baseH * aspect;
    } else {
      vbH = baseW / aspect;
    }
    const minX = DEFAULT_CENTER.x + pan.x - vbW / 2;
    const minY = DEFAULT_CENTER.y + pan.y - vbH / 2;
    return { minX, minY, width: vbW, height: vbH };
  }, [size, zoom, pan]);

  const invScale = 1 / Math.pow(zoom, 0.82);

  // Pan & Zoom handlers
  const handleWheel = useCallback((e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    setZoom((z) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((z * factor).toFixed(3)))));
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (e.button !== 0) return;
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      };
      setIsDragging(true);
    },
    [pan]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragRef.current.active) return;
      const dxPx = e.clientX - dragRef.current.startX;
      const dyPx = e.clientY - dragRef.current.startY;
      if (Math.hypot(dxPx, dyPx) > 4) {
        dragRef.current.moved = true;
      }
      const scaleX = viewBox.width / Math.max(1, size.width);
      const scaleY = viewBox.height / Math.max(1, size.height);
      const nextX = Math.max(-280, Math.min(280, dragRef.current.origPanX - dxPx * scaleX));
      const nextY = Math.max(-240, Math.min(240, dragRef.current.origPanY - dyPx * scaleY));
      setPan({ x: nextX, y: nextY });
    },
    [size, viewBox]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current.active = false;
    setIsDragging(false);
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z * 1.28).toFixed(3))));
  const handleZoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Number((z / 1.28).toFixed(3))));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Focus gently on selected commune when chosen from search/reader
  useEffect(() => {
    if (!selectedCommuneCode) return;
    const c = COMMUNE_BY_CODE.get(selectedCommuneCode);
    if (!c) return;
    setPan({
      x: Math.max(-260, Math.min(260, c.cx - DEFAULT_CENTER.x)),
      y: Math.max(-220, Math.min(220, c.cy - DEFAULT_CENTER.y)),
    });
    setZoom((z) => Math.max(z, 1.55));
  }, [selectedCommuneCode]);

  // Visible count badges (progressive by zoom so 169 communes stay legible & calm!)
  const visibleBadges = useMemo(() => {
    const items: { commune: CommuneGeo; count: number; isHighlight: boolean }[] = [];
    for (const c of COMMUNES_44) {
      const count = communeCounts.get(c.code) ?? 0;
      const isHighlight =
        c.code === selectedCommuneCode ||
        c.code === hoveredCommune?.code ||
        hoveredArticleCodes.has(c.code);
      if (count === 0 && !isHighlight) continue;

      // Show top hubs at 1x zoom, progressively reveal all covered communes as user zooms in
      const showByDensity =
        isHighlight ||
        zoom >= 2.2 ||
        (zoom >= 1.45 && count >= 4) ||
        count >= 12 ||
        (coveredCount <= 28 && count >= 1);

      if (showByDensity) {
        items.push({ commune: c, count, isHighlight });
      }
    }
    return items.sort((a, b) => Number(a.isHighlight) - Number(b.isHighlight) || a.count - b.count);
  }, [communeCounts, selectedCommuneCode, hoveredCommune, hoveredArticleCodes, zoom, coveredCount]);

  // Visible city labels
  const visibleCityLabels = useMemo(() => {
    return COMMUNES_44.filter((c) => {
      if (
        c.code === selectedCommuneCode ||
        c.code === hoveredCommune?.code ||
        hoveredArticleCodes.has(c.code)
      ) {
        return true;
      }
      if (MAJOR_CITY_CODES.has(c.code)) return true;
      if (zoom >= 2.3 && (communeCounts.get(c.code) ?? 0) >= 3) return true;
      if (zoom >= 3.2) return true;
      return false;
    });
  }, [selectedCommuneCode, hoveredCommune, hoveredArticleCodes, zoom, communeCounts]);

  const activeDelegationObj = useMemo(
    () => (selectedDelegation ? DELEGATIONS.find((d) => d.id === selectedDelegation) ?? null : null),
    [selectedDelegation]
  );

  const selectedCommuneObj = useMemo(
    () => (selectedCommuneCode ? COMMUNE_BY_CODE.get(selectedCommuneCode) ?? null : null),
    [selectedCommuneCode]
  );

  // Dynamic scale bar (approx 110 km across 780 SVG units => 0.141 km/unit)
  const scaleBar = useMemo(() => {
    const kmPerPx = (viewBox.width * 0.141) / Math.max(1, size.width);
    const targetKm = kmPerPx * 82;
    const nice = [1, 2, 5, 10, 15, 20, 25, 30].find((v) => v >= targetKm) ?? 30;
    const width = Math.max(48, Math.min(110, Math.round(nice / kmPerPx)));
    return { km: nice, width };
  }, [viewBox.width, size.width]);

  const handleCommuneClick = (commune: CommuneGeo) => {
    if (dragRef.current.moved) return;
    if (selectedCommuneCode === commune.code) {
      onSelectCommune(null);
      return;
    }
    const list = communeArticles.get(commune.code) ?? [];
    if (list.length === 1 && selectedCommuneCode === null && articles.length <= 25) {
      onOpenArticle(list[0]);
      return;
    }
    onSelectCommune(commune.code);
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none overflow-hidden bg-[#DCECE2]"
    >
      <svg
        role="img"
        aria-label="Carte interactive des 207 communes de Loire-Atlantique"
        viewBox={`${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`}
        className={`h-full w-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (!dragRef.current.moved && selectedCommuneCode) {
            onSelectCommune(null);
          }
        }}
      >
        <defs>
          <pattern id="marsh-pattern" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M1 5 H4 M5 2 H8" stroke="#6E957D" strokeWidth="0.65" strokeOpacity="0.45" />
          </pattern>
          <filter id="badge-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.4" stdDeviation="1.6" floodColor="#14261C" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* 1. Atlantic Ocean background */}
        <rect
          x={viewBox.minX - 200}
          y={viewBox.minY - 200}
          width={viewBox.width + 400}
          height={viewBox.height + 400}
          fill="#DCECE2"
        />

        {/* 2. Neighboring departments */}
        <g pointerEvents="none" aria-hidden="true">
          {NEIGHBOR_DEPARTMENTS.map((dep, idx) => (
            <path
              key={idx}
              d={dep.path}
              fill="#EDF4EF"
              stroke="#C5D8CB"
              strokeWidth={0.9 / zoom}
            />
          ))}
        </g>

        {/* 3. 207 Official Loire-Atlantique Communes (Choropleth + Multi-Commune Highlights) */}
        <g>
          {COMMUNES_44.map((commune) => {
            const count = communeCounts.get(commune.code) ?? 0;
            const isSelected = selectedCommuneCode === commune.code;
            const isHovered = hoveredCommune?.code === commune.code;
            const isInHoveredArticle = hoveredArticleCodes.has(commune.code);
            const isPrimaryHovered = hoveredArticle?.primaryCommuneCode === commune.code;
            const isDimmedDelegation =
              selectedDelegation !== null && commune.delegationId !== selectedDelegation;

            let fill = getDensityFill(count);
            let stroke = '#B9CFBF';
            let strokeWidth = 0.55 / zoom;

            if (isDimmedDelegation && !isInHoveredArticle && !isSelected) {
              fill = '#EEF3EF';
            }
            if (isHovered) {
              fill = count > 0 ? '#2C7A4B' : '#E3ECE6';
              stroke = '#14261C';
              strokeWidth = 1.4 / zoom;
            }
            if (isSelected) {
              fill = '#1F5A38';
              stroke = '#FFFFFF';
              strokeWidth = 1.8 / zoom;
            }
            if (isInHoveredArticle) {
              fill = isPrimaryHovered ? '#1F5A38' : '#D97706';
              stroke = '#FFFFFF';
              strokeWidth = 1.7 / zoom;
            }

            return (
              <path
                key={commune.code}
                d={commune.path}
                fill={fill}
                fillOpacity={isDimmedDelegation && !isInHoveredArticle && !isSelected ? 0.55 : 0.96}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
                className="cursor-pointer transition-colors duration-150"
                onMouseEnter={() => setHoveredCommune(commune)}
                onMouseLeave={() =>
                  setHoveredCommune((prev) => (prev?.code === commune.code ? null : prev))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  handleCommuneClick(commune);
                }}
              />
            );
          })}
        </g>

        {/* 4. Hydrography */}
        <g pointerEvents="none" aria-hidden="true">
          <path
            d={WATER_FEATURES.briere}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.75 / zoom}
            strokeOpacity="0.6"
          />
          <path d={WATER_FEATURES.briere} fill="url(#marsh-pattern)" opacity="0.7" />
          <path
            d={WATER_FEATURES.grandLieu}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.8 / zoom}
            strokeOpacity="0.8"
          />
          {RIVERS.map((river) => (
            <path
              key={river.id}
              d={river.path}
              fill="none"
              stroke={river.major ? '#B6D5C4' : '#9DC1AC'}
              strokeWidth={(river.major ? 3.5 : 1.15) / zoom}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={river.major ? 0.92 : 0.6}
            />
          ))}
          <path
            d={WATER_FEATURES.loireEstuary}
            fill="#DCECE2"
            stroke="#8FB39B"
            strokeWidth={0.7 / zoom}
            strokeOpacity="0.65"
          />
        </g>

        {/* 5. Multi-Commune Connecting Arcs (on hovered multi-commune article!) */}
        {multiArcs.length > 0 && (
          <g pointerEvents="none">
            {multiArcs.map((arc) => (
              <g key={arc.code}>
                <path
                  d={arc.d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3.2 * invScale}
                  strokeOpacity="0.85"
                  strokeLinecap="round"
                />
                <path
                  d={arc.d}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth={1.7 * invScale}
                  strokeDasharray={`${4 * invScale} ${3 * invScale}`}
                  strokeLinecap="round"
                />
                <circle
                  cx={arc.tx}
                  cy={arc.ty}
                  r={4.2 * invScale}
                  fill="#D97706"
                  stroke="#FFFFFF"
                  strokeWidth={1.5 * invScale}
                />
              </g>
            ))}
          </g>
        )}

        {/* 6. Clustered Commune Count Badges */}
        <g>
          {visibleBadges.map(({ commune, count, isHighlight }) => {
            const isPrimary = hoveredArticle?.primaryCommuneCode === commune.code;
            const isSecondary =
              hoveredArticleCodes.has(commune.code) && !isPrimary;
            const r =
              count >= 100
                ? 14
                : count >= 30
                ? 12
                : count >= 10
                ? 10.5
                : count >= 3
                ? 9
                : 7.5;

            const fill = isPrimary
              ? '#14261C'
              : isSecondary
              ? '#D97706'
              : selectedCommuneCode === commune.code
              ? '#14261C'
              : count >= 20
              ? '#1F5A38'
              : '#FFFFFF';
            const textColor =
              fill === '#FFFFFF' ? '#14261C' : '#FFFFFF';
            const strokeColor =
              fill === '#FFFFFF' ? '#1F5A38' : '#FFFFFF';

            return (
              <g
                key={`badge-${commune.code}`}
                transform={`translate(${commune.cx}, ${commune.cy}) scale(${invScale})`}
                role="button"
                tabIndex={0}
                aria-label={`${commune.name} : ${count} article${count > 1 ? 's' : ''}`}
                className="cursor-pointer outline-none"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseEnter={() => setHoveredCommune(commune)}
                onMouseLeave={() =>
                  setHoveredCommune((prev) => (prev?.code === commune.code ? null : prev))
                }
                onClick={(e) => {
                  e.stopPropagation();
                  handleCommuneClick(commune);
                }}
              >
                {isHighlight && (
                  <circle
                    r={r + 4.5}
                    fill={isSecondary ? '#D97706' : '#1F5A38'}
                    fillOpacity="0.22"
                  />
                )}
                <circle
                  r={r}
                  fill={fill}
                  stroke={strokeColor}
                  strokeWidth={isHighlight ? 2 : 1.4}
                  filter="url(#badge-shadow)"
                />
                {count > 0 && (
                  <text
                    y={3.2}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={count >= 100 ? 8.5 : 9}
                    fontWeight={700}
                    className="pointer-events-none select-none"
                  >
                    {count}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* 7. Progressive City Labels */}
        <g pointerEvents="none" aria-hidden="true">
          {visibleCityLabels.map((c) => {
            const count = communeCounts.get(c.code) ?? 0;
            const isMajor = c.population >= 25000 || c.code === '44036' || c.code === '44003';
            const isHighlighted =
              hoveredCommune?.code === c.code ||
              selectedCommuneCode === c.code ||
              hoveredArticleCodes.has(c.code);
            const yOffset = (count > 0 ? -14.5 : -5) * invScale;
            const fontSize = (isHighlighted ? 10.5 : isMajor ? 10 : 8.8) * invScale;
            return (
              <text
                key={`lbl-${c.code}`}
                x={c.cx}
                y={c.cy + yOffset}
                textAnchor="middle"
                fill={isHighlighted ? '#14261C' : '#263D2F'}
                fillOpacity={isHighlighted ? 1 : isMajor ? 0.9 : 0.78}
                fontSize={fontSize}
                fontWeight={isHighlighted || isMajor ? 700 : 500}
                paintOrder="stroke"
                stroke="#F2F7F3"
                strokeWidth={2.8 * invScale}
                strokeLinejoin="round"
              >
                {c.name}
              </text>
            );
          })}

          <text
            x={145}
            y={530}
            textAnchor="middle"
            fill="#4B6355"
            fillOpacity="0.46"
            fontSize={10 * invScale}
            fontStyle="italic"
            letterSpacing={1.4 * invScale}
          >
            Océan Atlantique
          </text>
        </g>
      </svg>

      {/* Top-Left HUD: Hovered Commune / Selected Commune / Multi-Commune Preview */}
      <div
        data-map-hud="true"
        className="pointer-events-auto absolute left-3 top-3 z-20 flex max-w-[calc(100%-70px)] flex-wrap items-center gap-1.5"
      >
        {hoveredArticle && hoveredArticle.isMultiCommune ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/45 bg-[#FFFBEB]/96 px-3 py-1 text-[11.5px] text-[#78350F] shadow-[0_3px_12px_rgba(20,38,28,0.12)] backdrop-blur-xs">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span className="font-semibold">
              Multi-communes ({hoveredArticle.communes.length}) :
            </span>
            <span className="max-w-[320px] truncate">
              {hoveredArticle.communes.slice(0, 4).join(' · ')}
              {hoveredArticle.communes.length > 4
                ? ` + ${hoveredArticle.communes.length - 4}`
                : ''}
            </span>
          </div>
        ) : hoveredCommune ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white/96 px-3 py-1 text-[11.5px] text-[#14261C] shadow-[0_2px_10px_rgba(20,38,28,0.1)] backdrop-blur-xs">
            <MapPin className="h-3 w-3 shrink-0 text-[#1F5A38]" />
            <span className="font-semibold">{hoveredCommune.name}</span>
            <span className="font-mono-pond text-[10.5px] text-[#4B6355]">
              {hoveredCommune.postalCode}
            </span>
            <span className="text-[#B9CFBF]">·</span>
            {(() => {
              const cnt = communeCounts.get(hoveredCommune.code) ?? 0;
              const multi = multiMentionCounts.get(hoveredCommune.code) ?? 0;
              return cnt === 0 ? (
                <span className="text-[11px] font-medium text-[#7B8C82]">
                  0 article (zone blanche)
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-[#1F5A38]">
                  {cnt} article{cnt > 1 ? 's' : ''}
                  {multi > 0 ? ` (dont ${multi} multi)` : ''}
                </span>
              );
            })()}
          </div>
        ) : selectedCommuneObj ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1F5A38]/30 bg-[#1F5A38] px-3 py-1 text-[11.5px] font-semibold text-white shadow-[0_3px_12px_rgba(20,38,28,0.18)]">
            <MapPin className="h-3 w-3 shrink-0" />
            <span>{selectedCommuneObj.name}</span>
            <span className="opacity-80">
              ({communeCounts.get(selectedCommuneObj.code) ?? 0})
            </span>
            <button
              type="button"
              onClick={() => onSelectCommune(null)}
              aria-label="Retirer le filtre commune"
              className="ml-0.5 rounded-full p-0.5 hover:bg-white/20"
            >
              <X className="h-3 w-3" />
            </button>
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
        ) : null}
      </div>

      {/* Top-Right Zoom Controls */}
      <div
        data-map-hud="true"
        className="pointer-events-auto absolute right-3 top-3 z-20 flex flex-col overflow-hidden rounded-[10px] border border-[#DDE7DF] bg-white/95 shadow-[0_4px_14px_rgba(20,38,28,0.12)] backdrop-blur-xs"
      >
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoomer"
          className="focus-ring flex h-8 w-8 items-center justify-center text-[#14261C] hover:bg-[#F7FAF8] hover:text-[#1F5A38] disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <span className="h-px w-full bg-[#DDE7DF]" />
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Dézoomer"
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
              aria-label="Recentrer la carte"
              title="Recentrer"
              className="focus-ring flex h-8 w-8 items-center justify-center text-[#1F5A38] hover:bg-[#E8F3EB]"
            >
              <LocateFixed className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom-Left Scale Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-[7px] bg-[#DCECE2]/88 px-2 py-1 backdrop-blur-[2px]"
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

      {/* Bottom-Right Compact Density & Coverage Legend */}
      <div
        aria-label="Légende de couverture communale"
        className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 rounded-[9px] border border-[#DDE7DF] bg-white/92 px-2.5 py-1.5 text-[10.5px] text-[#334C3D] shadow-xs backdrop-blur-xs"
      >
        <span className="font-semibold text-[#14261C]">
          {coveredCount}/207 communes
        </span>
        <span className="h-3 w-px bg-[#DDE7DF]" />
        <div className="flex items-center gap-1" title="Densité d'articles par commune">
          <span className="text-[9.5px] text-[#61786B]">0</span>
          <span className="h-2.5 w-2.5 rounded-[3px] border border-[#C5D8CB] bg-[#F7FAF8]" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#E1F1E6]" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#89C59F]" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#246C43]" />
          <span className="text-[9.5px] text-[#61786B]">50+</span>
        </div>
      </div>
    </div>
  );
};
