import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { cn } from '@/lib/lime/utils';
import {
  LoireAtlantiqueMapEngine,
  type LinkedArcSpec,
  type MapRenderData,
} from './mapEngine';

export interface LoireAtlantiqueCanvasMapHandle {
  flyToCommune: (code: string, offsetForDrawer?: boolean) => void;
  flyToCommunes: (codes: string[], offsetForDrawer?: boolean) => void;
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export interface LoireAtlantiqueCanvasMapProps {
  articleCounts: Map<string, number>;
  totalCounts: Map<string, number>;
  selectedCommuneCode: string | null;
  linkedArcs: LinkedArcSpec | null;
  activeCommuneSet: Set<string> | null;
  emphasizeUncovered: boolean;
  theme: 'light' | 'dark';
  onSelectCommune: (code: string) => void;
  onHoverCommune?: (code: string | null) => void;
  onScaleChange?: (km: number, px: number) => void;
}

export const LoireAtlantiqueCanvasMap = forwardRef<
  LoireAtlantiqueCanvasMapHandle,
  LoireAtlantiqueCanvasMapProps
>(function LoireAtlantiqueCanvasMap(
  {
    articleCounts,
    totalCounts,
    selectedCommuneCode,
    linkedArcs,
    activeCommuneSet,
    emphasizeUncovered,
    theme,
    onSelectCommune,
    onHoverCommune,
    onScaleChange,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<LoireAtlantiqueMapEngine | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringCommune, setIsHoveringCommune] = useState(false);

  // Pointer & pinch tracking refs (no re-renders during drag/pinch)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastPinchDistRef = useRef<number | null>(null);
  const lastPinchMidRef = useRef<{ x: number; y: number } | null>(null);

  const callbacksRef = useRef({ onSelectCommune, onHoverCommune, onScaleChange });
  callbacksRef.current = { onSelectCommune, onHoverCommune, onScaleChange };

  useImperativeHandle(
    ref,
    () => ({
      flyToCommune: (code: string, offsetForDrawer = true) => {
        engineRef.current?.flyToCommune(code, offsetForDrawer);
      },
      flyToCommunes: (codes: string[], offsetForDrawer = true) => {
        engineRef.current?.flyToCommunes(codes, offsetForDrawer);
      },
      resetView: () => {
        engineRef.current?.resetView();
      },
      zoomIn: () => {
        engineRef.current?.zoomStep(1);
      },
      zoomOut: () => {
        engineRef.current?.zoomStep(-1);
      },
    }),
    []
  );

  // Mount Canvas engine once + ResizeObserver + non-passive wheel zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const engine = new LoireAtlantiqueMapEngine(canvas, {
      onHoverChange: (code) => {
        setIsHoveringCommune(code !== null);
        callbacksRef.current.onHoverCommune?.(code);
      },
      onScaleChange: (km, px) => {
        callbacksRef.current.onScaleChange?.(km, px);
      },
    });
    engineRef.current = engine;

    const rect = container.getBoundingClientRect();
    engine.resize(rect.width, rect.height);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        engine.resize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(container);

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = canvas.getBoundingClientRect();
      const sx = e.clientX - box.left;
      const sy = e.clientY - box.top;
      // Smooth proportional zoom factor for both trackpad pinch & mouse wheel
      const delta = Math.max(-180, Math.min(180, e.deltaY));
      const factor = Math.exp(-delta * 0.0022);
      engine.zoomAt(sx, sy, factor, false);
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
      observer.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Push render data updates cleanly into the Canvas engine
  useEffect(() => {
    const renderData: MapRenderData = {
      articleCounts,
      totalCounts,
      selectedCommuneCode,
      linkedArcs,
      activeCommuneSet,
      emphasizeUncovered,
    };
    engineRef.current?.setData(renderData);
  }, [
    articleCounts,
    totalCounts,
    selectedCommuneCode,
    linkedArcs,
    activeCommuneSet,
    emphasizeUncovered,
  ]);

  // Re-read Lime CSS custom properties whenever light/dark theme flips
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      engineRef.current?.refreshTheme();
    });
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const getLocalCoords = (clientX: number, clientY: number) => {
    const box = canvasRef.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return { x: clientX - box.left, y: clientY - box.top };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getLocalCoords(e.clientX, e.clientY);
    pointersRef.current.set(e.pointerId, pos);

    if (pointersRef.current.size === 1) {
      dragOriginRef.current = { x: pos.x, y: pos.y, moved: false };
      lastPinchDistRef.current = null;
      lastPinchMidRef.current = null;
      engineRef.current?.startDrag();
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()];
      lastPinchDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      lastPinchMidRef.current = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      if (dragOriginRef.current) dragOriginRef.current.moved = true;
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    const pos = getLocalCoords(e.clientX, e.clientY);

    if (!pointersRef.current.has(e.pointerId)) {
      engine.handlePointerHover(pos.x, pos.y);
      return;
    }

    const prev = pointersRef.current.get(e.pointerId)!;
    pointersRef.current.set(e.pointerId, pos);

    if (pointersRef.current.size === 1) {
      const dx = pos.x - prev.x;
      const dy = pos.y - prev.y;
      if (dragOriginRef.current) {
        const totalDist = Math.hypot(
          pos.x - dragOriginRef.current.x,
          pos.y - dragOriginRef.current.y
        );
        if (totalDist > 5) {
          dragOriginRef.current.moved = true;
        }
      }
      engine.dragBy(dx, dy);
    } else if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

      if (lastPinchMidRef.current) {
        engine.dragBy(mid.x - lastPinchMidRef.current.x, mid.y - lastPinchMidRef.current.y);
      }
      if (lastPinchDistRef.current && lastPinchDistRef.current > 8 && dist > 8) {
        const factor = dist / lastPinchDistRef.current;
        engine.zoomAt(mid.x, mid.y, factor, false);
      }
      lastPinchDistRef.current = dist;
      lastPinchMidRef.current = mid;
    }
  };

  const handlePointerUpOrCancel = (e: PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const pos = getLocalCoords(e.clientX, e.clientY);
    const wasSingleClick =
      e.type === 'pointerup' &&
      pointersRef.current.size === 1 &&
      dragOriginRef.current !== null &&
      !dragOriginRef.current.moved;

    pointersRef.current.delete(e.pointerId);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (pointersRef.current.size < 2) {
      lastPinchDistRef.current = null;
      lastPinchMidRef.current = null;
    }

    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      engine?.endDrag();
      dragOriginRef.current = null;

      if (wasSingleClick && engine) {
        const hit = engine.pickCommuneAt(pos.x, pos.y);
        if (hit) {
          callbacksRef.current.onSelectCommune(hit);
        }
      }
    }
  };

  const handlePointerLeave = () => {
    if (pointersRef.current.size === 0) {
      engineRef.current?.clearHover();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      engine.zoomStep(1);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      engine.zoomStep(-1);
    } else if (e.key === '0') {
      e.preventDefault();
      engine.resetView();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      engine.panByScreen(-80, 0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      engine.panByScreen(80, 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      engine.panByScreen(0, -80);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      engine.panByScreen(0, 80);
    }
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-surface">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Carte interactive des 207 communes de Loire-Atlantique. Utilisez les flèches pour déplacer la carte, plus et moins pour zoomer, ou sélectionnez une commune."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        className={cn(
          'block h-full w-full touch-none select-none',
          isDragging ? 'cursor-grabbing' : isHoveringCommune ? 'cursor-pointer' : 'cursor-grab'
        )}
      />
    </div>
  );
});
