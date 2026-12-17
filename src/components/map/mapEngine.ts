import { COMMUNES_44, type CommuneGeo } from '@/data/communes44Geo';
import {
  DELEGATIONS,
  DEPT_44_OUTLINE_PATH,
  MAP_VIEWBOX,
  NEIGHBOR_DEPARTMENTS,
  RIVERS,
  WATER_FEATURES,
} from '@/data/loireAtlantiqueGeo';

export interface LimeCanvasPalette {
  page: string;
  surface: string;
  surface2: string;
  surface3: string;
  raised: string;
  fg: string;
  fg2: string;
  fg3: string;
  fgInverse: string;
  line: string;
  lineStrong: string;
  ink: string;
  accent: string;
  accentWash: string;
  accentLine: string;
  onAccent: string;
  fontSans: string;
  isDark: boolean;
}

export interface LinkedArcSpec {
  fromCode: string;
  toCodes: string[];
  emphasis: 'article' | 'commune';
}

export interface MapRenderData {
  /** Number of articles matching the current map filter per commune code */
  articleCounts: Map<string, number>;
  /** Total corpus article counts (used to clearly identify the 28 silent communes) */
  totalCounts: Map<string, number>;
  /** Currently selected commune INSEE code */
  selectedCommuneCode: string | null;
  /** Currently active multi-commune linking arcs */
  linkedArcs: LinkedArcSpec | null;
  /** Optional highlighted commune subset (e.g. when filtering by an issue or scope) */
  activeCommuneSet: Set<string> | null;
  /** Whether to highlight the 28 communes without detected mention */
  emphasizeUncovered: boolean;
}

export interface CameraState {
  cx: number;
  cy: number;
  zoom: number;
}

interface CompiledCommune {
  geo: CommuneGeo;
  path2D: Path2D;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  isMajor: boolean;
}

interface CompiledLayer {
  id: string;
  name: string;
  path2D: Path2D;
  major?: boolean;
  labelX?: number;
  labelY?: number;
  shortName?: string;
}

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
  '44110', // Nort-sur-Erdre
  '44129', // Pontchâteau
]);

const SHORT_CITY_LABELS: Record<string, string> = {
  '44003': 'Ancenis',
  '44087': 'Machecoul',
  '44125': 'Piriac',
  '44055': 'La Baule',
  '44190': 'Saint-Sébastien',
  '44162': 'Saint-Herblain',
  '44143': 'Rezé',
};

const WORLD_CENTER_X = 500;
const WORLD_CENTER_Y = 415;
const WORLD_SPAN_X = 760;
const WORLD_SPAN_Y = 660;
const MIN_ZOOM = 0.72;
const MAX_ZOOM = 7.5;

function computePathBounds(d: string): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  const nums = d.match(/-?\d+(?:\.\d+)?/g);
  if (nums) {
    for (let i = 0; i < nums.length - 1; i += 2) {
      const x = Number.parseFloat(nums[i]);
      const y = Number.parseFloat(nums[i + 1]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY };
}

export function readLimePalette(element: HTMLElement): LimeCanvasPalette {
  const scope = (element.closest('.lime') as HTMLElement | null) ?? element;
  const styles = getComputedStyle(scope);
  const read = (token: string) => styles.getPropertyValue(token).trim();
  const isDark =
    scope.getAttribute('data-theme') === 'dark' ||
    document.documentElement.getAttribute('data-theme') === 'dark';

  return {
    page: read('--page'),
    surface: read('--surface'),
    surface2: read('--surface-2'),
    surface3: read('--surface-3'),
    raised: read('--raised'),
    fg: read('--fg'),
    fg2: read('--fg-2'),
    fg3: read('--fg-3'),
    fgInverse: read('--fg-inverse'),
    line: read('--line'),
    lineStrong: read('--line-strong'),
    ink: read('--ink'),
    accent: read('--accent'),
    accentWash: read('--accent-wash'),
    accentLine: read('--accent-line'),
    onAccent: read('--on-accent'),
    fontSans: read('--font-sans') || 'Hanken Grotesk, sans-serif',
    isDark,
  };
}

export class LoireAtlantiqueMapEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private palette: LimeCanvasPalette;

  private communes: CompiledCommune[];
  private communeByCode: Map<string, CompiledCommune>;
  private neighbors: CompiledLayer[];
  private delegations: CompiledLayer[];
  private waterFeatures: CompiledLayer[];
  private rivers: CompiledLayer[];
  private deptOutline: Path2D;

  private width = 1;
  private height = 1;
  private dpr = 1;
  private baseScale = 1;

  // Imperative camera state (zero React state during animation)
  private cx = WORLD_CENTER_X;
  private cy = WORLD_CENTER_Y;
  private zoom = 1;
  private targetCx = WORLD_CENTER_X;
  private targetCy = WORLD_CENTER_Y;
  private targetZoom = 1;
  private vx = 0;
  private vy = 0;
  private isDragging = false;
  private reducedMotion = false;

  private hoveredCommuneCode: string | null = null;
  private data: MapRenderData = {
    articleCounts: new Map(),
    totalCounts: new Map(),
    selectedCommuneCode: null,
    linkedArcs: null,
    activeCommuneSet: null,
    emphasizeUncovered: false,
  };

  private rafId: number | null = null;
  private lastFrameTime = 0;
  private needsDraw = true;
  private onHoverChange?: (code: string | null) => void;
  private onScaleChange?: (km: number, px: number) => void;
  private lastScaleKey = '';

  constructor(
    canvas: HTMLCanvasElement,
    options?: {
      onHoverChange?: (code: string | null) => void;
      onScaleChange?: (km: number, px: number) => void;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Impossible d’initialiser le contexte 2D Canvas.');
    }
    this.ctx = ctx;
    this.onHoverChange = options?.onHoverChange;
    this.onScaleChange = options?.onScaleChange;
    this.palette = readLimePalette(canvas);
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pre-compile all vector geometry into Path2D once
    this.communes = COMMUNES_44.map((geo) => {
      const bounds = computePathBounds(geo.path);
      return {
        geo,
        path2D: new Path2D(geo.path),
        ...bounds,
        isMajor: MAJOR_CITY_CODES.has(geo.code),
      };
    });
    this.communeByCode = new Map(this.communes.map((c) => [c.geo.code, c]));

    this.neighbors = NEIGHBOR_DEPARTMENTS.map((n) => ({
      id: n.code,
      name: n.name,
      path2D: new Path2D(n.path),
    }));

    this.delegations = DELEGATIONS.map((d) => ({
      id: d.id,
      name: d.name,
      shortName: d.shortName,
      path2D: new Path2D(d.path),
      labelX: d.labelX,
      labelY: d.labelY,
    }));

    this.waterFeatures = Object.entries(WATER_FEATURES).map(([id, d]) => ({
      id,
      name: id,
      path2D: new Path2D(d),
    }));

    this.rivers = RIVERS.map((r) => ({
      id: r.id,
      name: r.name,
      major: r.major,
      path2D: new Path2D(r.path),
    }));

    this.deptOutline = new Path2D(DEPT_44_OUTLINE_PATH);
  }

  public resize(cssWidth: number, cssHeight: number): void {
    const safeW = Math.max(1, Math.floor(cssWidth));
    const safeH = Math.max(1, Math.floor(cssHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = safeW;
    this.height = safeH;
    this.dpr = dpr;

    this.canvas.width = Math.round(safeW * dpr);
    this.canvas.height = Math.round(safeH * dpr);

    // Reserve gentle breathing room for floating top nav & bottom controls
    const padX = safeW < 640 ? 28 : 96;
    const padY = safeH < 640 ? 132 : 168;
    const availW = Math.max(200, safeW - padX);
    const availH = Math.max(200, safeH - padY);
    this.baseScale = Math.min(availW / WORLD_SPAN_X, availH / WORLD_SPAN_Y);

    this.requestRender();
  }

  public refreshTheme(): void {
    this.palette = readLimePalette(this.canvas);
    this.requestRender();
  }

  public setData(next: MapRenderData): void {
    this.data = next;
    this.requestRender();
  }

  public getCamera(): CameraState {
    return { cx: this.cx, cy: this.cy, zoom: this.zoom };
  }

  public screenToWorld(sx: number, sy: number): { x: number; y: number } {
    const scale = this.baseScale * this.zoom;
    const x = (sx - this.width / 2) / scale + this.cx;
    const y = (sy - this.height / 2) / scale + this.cy;
    return { x, y };
  }

  public worldToScreen(wx: number, wy: number): { x: number; y: number } {
    const scale = this.baseScale * this.zoom;
    return {
      x: (wx - this.cx) * scale + this.width / 2,
      y: (wy - this.cy) * scale + this.height / 2,
    };
  }

  public pickCommuneAt(sx: number, sy: number): string | null {
    const { x: wx, y: wy } = this.screenToWorld(sx, sy);
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < this.communes.length; i += 1) {
      const c = this.communes[i];
      if (wx < c.minX || wx > c.maxX || wy < c.minY || wy > c.maxY) continue;
      if (this.ctx.isPointInPath(c.path2D, wx, wy)) {
        this.ctx.restore();
        return c.geo.code;
      }
    }
    this.ctx.restore();
    return null;
  }

  public handlePointerHover(sx: number, sy: number): string | null {
    const hit = this.pickCommuneAt(sx, sy);
    if (hit !== this.hoveredCommuneCode) {
      this.hoveredCommuneCode = hit;
      this.onHoverChange?.(hit);
      this.requestRender();
    }
    return hit;
  }

  public clearHover(): void {
    if (this.hoveredCommuneCode !== null) {
      this.hoveredCommuneCode = null;
      this.onHoverChange?.(null);
      this.requestRender();
    }
  }

  public startDrag(): void {
    this.isDragging = true;
    this.vx = 0;
    this.vy = 0;
    this.targetCx = this.cx;
    this.targetCy = this.cy;
    this.targetZoom = this.zoom;
  }

  public dragBy(dxScreen: number, dyScreen: number): void {
    const scale = this.baseScale * this.zoom;
    const dWx = dxScreen / scale;
    const dWy = dyScreen / scale;
    this.cx = this.clampCx(this.cx - dWx);
    this.cy = this.clampCy(this.cy - dWy);
    this.targetCx = this.cx;
    this.targetCy = this.cy;
    this.vx = -dWx;
    this.vy = -dWy;
    this.requestRender();
  }

  public endDrag(): void {
    this.isDragging = false;
    if (!this.reducedMotion && (Math.abs(this.vx) > 0.3 || Math.abs(this.vy) > 0.3)) {
      this.requestRender();
    } else {
      this.vx = 0;
      this.vy = 0;
    }
  }

  public zoomAt(sx: number, sy: number, factor: number, smooth = false): void {
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, (smooth ? this.targetZoom : this.zoom) * factor));
    const currentScale = this.baseScale * this.zoom;
    const worldX = (sx - this.width / 2) / currentScale + this.cx;
    const worldY = (sy - this.height / 2) / currentScale + this.cy;

    const nextScale = this.baseScale * nextZoom;
    const nextCx = this.clampCx(worldX - (sx - this.width / 2) / nextScale);
    const nextCy = this.clampCy(worldY - (sy - this.height / 2) / nextScale);

    this.vx = 0;
    this.vy = 0;

    if (smooth && !this.reducedMotion) {
      this.targetZoom = nextZoom;
      this.targetCx = nextCx;
      this.targetCy = nextCy;
    } else {
      this.zoom = nextZoom;
      this.targetZoom = nextZoom;
      this.cx = nextCx;
      this.cy = nextCy;
      this.targetCx = nextCx;
      this.targetCy = nextCy;
    }
    this.requestRender();
  }

  public zoomStep(direction: 1 | -1): void {
    const factor = direction > 0 ? 1.45 : 1 / 1.45;
    this.zoomAt(this.width / 2, this.height / 2, factor, true);
  }

  public panByScreen(dxScreen: number, dyScreen: number): void {
    const scale = this.baseScale * this.zoom;
    this.vx = 0;
    this.vy = 0;
    this.targetCx = this.clampCx(this.targetCx + dxScreen / scale);
    this.targetCy = this.clampCy(this.targetCy + dyScreen / scale);
    if (this.reducedMotion) {
      this.cx = this.targetCx;
      this.cy = this.targetCy;
    }
    this.requestRender();
  }

  public resetView(): void {
    this.vx = 0;
    this.vy = 0;
    this.targetCx = WORLD_CENTER_X;
    this.targetCy = WORLD_CENTER_Y;
    this.targetZoom = 1;
    if (this.reducedMotion) {
      this.cx = this.targetCx;
      this.cy = this.targetCy;
      this.zoom = this.targetZoom;
    }
    this.requestRender();
  }

  public flyToCommune(code: string, offsetForDrawer = false): void {
    const item = this.communeByCode.get(code);
    if (!item) return;

    const spanW = Math.max(36, item.maxX - item.minX);
    const spanH = Math.max(36, item.maxY - item.minY);
    const isDesktop = this.width >= 640;
    const availW = offsetForDrawer && isDesktop ? Math.max(220, this.width - 432) : this.width - 48;
    const availH = offsetForDrawer && !isDesktop ? Math.max(160, this.height * 0.44 - 72) : this.height - 160;
    const desiredZoom = Math.max(
      2.0,
      Math.min(4.0, Math.min((availW * 0.36) / (spanW * this.baseScale), (availH * 0.42) / (spanH * this.baseScale)))
    );

    const targetScale = this.baseScale * desiredZoom;
    // Desktop right sheet (400px): nudge center right so commune sits centered in left visible area.
    // Mobile half bottom sheet (~52dvh): nudge center down so commune sits centered in top visible map half.
    const drawerShiftX = offsetForDrawer && isDesktop ? 200 : 0;
    const drawerShiftY = offsetForDrawer && !isDesktop ? this.height * 0.21 : 0;

    this.vx = 0;
    this.vy = 0;
    this.targetCx = this.clampCx(item.geo.cx + drawerShiftX / targetScale);
    this.targetCy = this.clampCy(item.geo.cy + drawerShiftY / targetScale);
    this.targetZoom = desiredZoom;

    if (this.reducedMotion) {
      this.cx = this.targetCx;
      this.cy = this.targetCy;
      this.zoom = this.targetZoom;
    }
    this.requestRender();
  }

  public flyToCommunes(codes: string[], offsetForDrawer = true): void {
    if (codes.length === 0) return;
    if (codes.length === 1) {
      this.flyToCommune(codes[0], offsetForDrawer);
      return;
    }
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    let found = 0;

    for (const code of codes) {
      const c = this.communeByCode.get(code);
      if (!c) continue;
      found += 1;
      if (c.minX < minX) minX = c.minX;
      if (c.minY < minY) minY = c.minY;
      if (c.maxX > maxX) maxX = c.maxX;
      if (c.maxY > maxY) maxY = c.maxY;
    }
    if (!found) return;

    const spanW = Math.max(90, maxX - minX);
    const spanH = Math.max(90, maxY - minY);
    const isDesktop = this.width >= 640;
    const usableW = offsetForDrawer && isDesktop ? Math.max(240, this.width - 448) : this.width - 56;
    const usableH = offsetForDrawer && !isDesktop ? Math.max(180, this.height * 0.44 - 76) : this.height - 200;
    const fitZoom = Math.max(
      0.85,
      Math.min(3.5, Math.min(usableW / (spanW * this.baseScale), usableH / (spanH * this.baseScale)) * 0.78)
    );
    const drawerShiftX = offsetForDrawer && isDesktop ? 200 : 0;
    const drawerShiftY = offsetForDrawer && !isDesktop ? this.height * 0.21 : 0;
    const targetScale = this.baseScale * fitZoom;

    this.vx = 0;
    this.vy = 0;
    this.targetCx = this.clampCx((minX + maxX) / 2 + drawerShiftX / targetScale);
    this.targetCy = this.clampCy((minY + maxY) / 2 + drawerShiftY / targetScale);
    this.targetZoom = fitZoom;

    if (this.reducedMotion) {
      this.cx = this.targetCx;
      this.cy = this.targetCy;
      this.zoom = this.targetZoom;
    }
    this.requestRender();
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private clampCx(val: number): number {
    return Math.max(40, Math.min(960, val));
  }

  private clampCy(val: number): number {
    return Math.max(10, Math.min(820, val));
  }

  private requestRender(): void {
    this.needsDraw = true;
    if (this.rafId === null) {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number): void => {
    this.rafId = null;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    let animating = false;

    // Inertia glide when released after dragging
    if (!this.isDragging && (Math.abs(this.vx) > 0.08 || Math.abs(this.vy) > 0.08)) {
      const damping = Math.pow(0.08, dt);
      this.cx = this.clampCx(this.cx + this.vx);
      this.cy = this.clampCy(this.cy + this.vy);
      this.targetCx = this.cx;
      this.targetCy = this.cy;
      this.vx *= damping;
      this.vy *= damping;
      if (Math.abs(this.vx) <= 0.08 && Math.abs(this.vy) <= 0.08) {
        this.vx = 0;
        this.vy = 0;
      } else {
        animating = true;
      }
      this.needsDraw = true;
    }

    // Smooth exponential camera lerp toward target
    const dCx = this.targetCx - this.cx;
    const dCy = this.targetCy - this.cy;
    const dZoom = this.targetZoom - this.zoom;
    if (Math.abs(dCx) > 0.08 || Math.abs(dCy) > 0.08 || Math.abs(dZoom) > 0.002) {
      const t = 1 - Math.exp(-dt * 11);
      this.cx += dCx * t;
      this.cy += dCy * t;
      this.zoom += dZoom * t;
      animating = true;
      this.needsDraw = true;
    } else if (dCx !== 0 || dCy !== 0 || dZoom !== 0) {
      this.cx = this.targetCx;
      this.cy = this.targetCy;
      this.zoom = this.targetZoom;
      this.needsDraw = true;
    }

    if (this.needsDraw) {
      this.needsDraw = false;
      this.draw();
    }

    if (animating) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private updateScaleBar(): void {
    if (!this.onScaleChange) return;
    const pxPerKm = (MAP_VIEWBOX.pxFor50Km / 50) * this.baseScale * this.zoom;
    const candidates = [50, 20, 10, 5, 2, 1];
    let bestKm = 20;
    for (const km of candidates) {
      const px = km * pxPerKm;
      if (px >= 48 && px <= 130) {
        bestKm = km;
        break;
      }
    }
    const px = Math.round(bestKm * pxPerKm);
    const key = `${bestKm}:${px}`;
    if (key !== this.lastScaleKey) {
      this.lastScaleKey = key;
      this.onScaleChange(bestKm, px);
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    const p = this.palette;
    const scale = this.baseScale * this.zoom;

    // 1. Clear full canvas with Lime --surface paper/dark background
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = p.surface;
    ctx.fillRect(0, 0, this.width, this.height);

    // Enter world transform
    ctx.save();
    ctx.translate(this.width / 2, this.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-this.cx, -this.cy);

    // 2. Neighboring departments (quiet architectural backdrop)
    ctx.fillStyle = p.surface2;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 0.85 / scale;
    ctx.globalAlpha = p.isDark ? 0.42 : 0.6;
    for (const neighbor of this.neighbors) {
      ctx.fill(neighbor.path2D);
      ctx.stroke(neighbor.path2D);
    }
    ctx.globalAlpha = 1;

    // 3. Base drop contour of Loire-Atlantique
    ctx.save();
    ctx.fillStyle = p.page;
    ctx.fill(this.deptOutline);
    ctx.restore();

    // Pre-compute linked polygon set
    const linkedSet = new Set<string>();
    const linkedFrom = this.data.linkedArcs?.fromCode ?? null;
    if (this.data.linkedArcs) {
      linkedSet.add(this.data.linkedArcs.fromCode);
      for (const code of this.data.linkedArcs.toCodes) {
        linkedSet.add(code);
      }
    }

    // 4. All 207 Loire-Atlantique communes with choropleth density shading
    const activeSet = this.data.activeCommuneSet;
    for (let i = 0; i < this.communes.length; i += 1) {
      const item = this.communes[i];
      const code = item.geo.code;
      const count = this.data.articleCounts.get(code) ?? 0;
      const totalCount = this.data.totalCounts.get(code) ?? 0;
      const isSelected = code === this.data.selectedCommuneCode;
      const isHovered = code === this.hoveredCommuneCode;
      const isLinked = linkedSet.has(code);
      const isDimmed = activeSet !== null && !activeSet.has(code) && !isSelected && !isLinked;

      // Fill by density using strictly Lime CSS surface tokens
      if (isSelected || isHovered || isLinked) {
        ctx.fillStyle = p.accentWash;
        ctx.fill(item.path2D);
      } else if (totalCount === 0) {
        ctx.fillStyle = p.surface;
        ctx.fill(item.path2D);
        if (this.data.emphasizeUncovered) {
          ctx.save();
          ctx.fillStyle = p.accentWash;
          ctx.globalAlpha = 0.55;
          ctx.fill(item.path2D);
          ctx.restore();
        }
      } else if (isDimmed) {
        ctx.fillStyle = p.surface;
        ctx.fill(item.path2D);
      } else if (count >= 15) {
        ctx.fillStyle = p.surface3;
        ctx.fill(item.path2D);
        ctx.save();
        ctx.fillStyle = p.fg;
        ctx.globalAlpha = p.isDark ? 0.14 : 0.12;
        ctx.fill(item.path2D);
        ctx.restore();
      } else if (count >= 6) {
        ctx.fillStyle = p.surface3;
        ctx.fill(item.path2D);
      } else if (count >= 3) {
        ctx.fillStyle = p.surface2;
        ctx.fill(item.path2D);
      } else if (count >= 1) {
        ctx.fillStyle = p.page;
        ctx.fill(item.path2D);
      } else {
        ctx.fillStyle = p.surface;
        ctx.fill(item.path2D);
      }

      // Commune hairline border
      ctx.strokeStyle = totalCount === 0 && this.data.emphasizeUncovered ? p.accentLine : p.lineStrong;
      ctx.lineWidth = (totalCount === 0 && this.data.emphasizeUncovered ? 1.15 : 0.65) / scale;
      if (totalCount === 0) {
        ctx.setLineDash([2.5 / scale, 2.5 / scale]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke(item.path2D);
    }
    ctx.setLineDash([]);

    // 5. Delegation boundaries (subtle architectural division)
    ctx.strokeStyle = p.fg3;
    ctx.globalAlpha = p.isDark ? 0.35 : 0.28;
    ctx.lineWidth = 1.15 / scale;
    for (const del of this.delegations) {
      ctx.stroke(del.path2D);
    }
    ctx.globalAlpha = 1;

    // 6. Water features & rivers (clipped cleanly to Loire-Atlantique boundary)
    ctx.save();
    ctx.clip(this.deptOutline);
    ctx.fillStyle = p.surface3;
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 0.8 / scale;
    ctx.globalAlpha = p.isDark ? 0.85 : 0.9;
    for (const w of this.waterFeatures) {
      ctx.fill(w.path2D);
      ctx.stroke(w.path2D);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of this.rivers) {
      ctx.strokeStyle = p.fg3;
      ctx.globalAlpha = r.major ? (p.isDark ? 0.34 : 0.26) : p.isDark ? 0.18 : 0.14;
      ctx.lineWidth = (r.major ? 2.2 : 1.0) / scale;
      ctx.stroke(r.path2D);
    }
    ctx.restore();

    // 7. Crisp Loire-Atlantique outer border
    ctx.strokeStyle = p.fg;
    ctx.globalAlpha = p.isDark ? 0.52 : 0.38;
    ctx.lineWidth = 1.4 / scale;
    ctx.stroke(this.deptOutline);
    ctx.globalAlpha = 1;

    // 8. Linked commune polygon outlines (multi-commune articles)
    if (linkedSet.size > 0) {
      for (const code of linkedSet) {
        const item = this.communeByCode.get(code);
        if (!item) continue;
        ctx.strokeStyle = code === linkedFrom ? p.fg : p.accentLine;
        ctx.lineWidth = (code === linkedFrom ? 2.1 : 1.65) / scale;
        if (code !== linkedFrom && this.data.linkedArcs?.emphasis === 'commune') {
          ctx.setLineDash([4 / scale, 3 / scale]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke(item.path2D);
      }
      ctx.setLineDash([]);
    }

    // 9. Hovered & Selected commune crisp outlines
    if (this.hoveredCommuneCode) {
      const hovered = this.communeByCode.get(this.hoveredCommuneCode);
      if (hovered) {
        ctx.strokeStyle = p.accentLine;
        ctx.lineWidth = 1.9 / scale;
        ctx.stroke(hovered.path2D);
      }
    }
    if (this.data.selectedCommuneCode) {
      const selected = this.communeByCode.get(this.data.selectedCommuneCode);
      if (selected) {
        ctx.strokeStyle = p.fg;
        ctx.lineWidth = 2.2 / scale;
        ctx.stroke(selected.path2D);
      }
    }

    // 10. Curved quadratic Bézier multi-commune arcs (in world space, crisp width in screen px)
    if (this.data.linkedArcs) {
      const origin = this.communeByCode.get(this.data.linkedArcs.fromCode);
      if (origin) {
        const isArticleArc = this.data.linkedArcs.emphasis === 'article';
        for (const toCode of this.data.linkedArcs.toCodes) {
          if (toCode === origin.geo.code) continue;
          const target = this.communeByCode.get(toCode);
          if (!target) continue;

          const x1 = origin.geo.cx;
          const y1 = origin.geo.cy;
          const x2 = target.geo.cx;
          const y2 = target.geo.cy;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const dist = Math.hypot(dx, dy);
          if (dist < 1) continue;

          // Graceful upward-biased perpendicular curve
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const lift = Math.min(85, Math.max(18, dist * 0.24));
          const nx = -dy / dist;
          const ny = dx / dist;
          const sign = ny < 0 ? 1 : -1;
          const cpx = mx + nx * lift * sign;
          const cpy = my + ny * lift * sign;

          // Subtle halo underlay for readability over borders
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(cpx, cpy, x2, y2);
          ctx.strokeStyle = p.page;
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = (isArticleArc ? 4.2 : 3.0) / scale;
          ctx.setLineDash([]);
          ctx.stroke();

          // Foreground crisp arc
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(cpx, cpy, x2, y2);
          ctx.strokeStyle = isArticleArc ? p.fg : p.accentLine;
          ctx.globalAlpha = isArticleArc ? 0.92 : 0.78;
          ctx.lineWidth = (isArticleArc ? 2.1 : 1.55) / scale;
          if (!isArticleArc) {
            ctx.setLineDash([5 / scale, 4 / scale]);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;

          // Terminal node dot on target commune
          ctx.beginPath();
          ctx.arc(x2, y2, (isArticleArc ? 4.5 : 3.5) / scale, 0, Math.PI * 2);
          ctx.fillStyle = p.accent;
          ctx.fill();
          ctx.strokeStyle = p.fg;
          ctx.lineWidth = 1.4 / scale;
          ctx.stroke();
        }
      }
    }

    // 11. Single acid-lime active beacon dot on selected commune (or hovered if none selected)
    const beaconCode = this.data.selectedCommuneCode ?? linkedFrom;
    if (beaconCode) {
      const beacon = this.communeByCode.get(beaconCode);
      if (beacon) {
        ctx.beginPath();
        ctx.arc(beacon.geo.cx, beacon.geo.cy, 8.5 / scale, 0, Math.PI * 2);
        ctx.fillStyle = p.accentWash;
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(beacon.geo.cx, beacon.geo.cy, 5 / scale, 0, Math.PI * 2);
        ctx.fillStyle = p.accent;
        ctx.fill();
        ctx.strokeStyle = p.fg;
        ctx.lineWidth = 1.6 / scale;
        ctx.stroke();
      }
    }

    ctx.restore(); // Back to crisp CSS-pixel screen coordinates

    // 12. Screen-space typography & decluttered labels (always sharp!)
    this.drawLabels(ctx, p, linkedSet);

    this.updateScaleBar();
  }

  private drawLabels(
    ctx: CanvasRenderingContext2D,
    p: LimeCanvasPalette,
    linkedSet: Set<string>
  ): void {
    const occupied: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const collides = (x1: number, y1: number, x2: number, y2: number) => {
      for (let i = 0; i < occupied.length; i += 1) {
        const b = occupied[i];
        if (x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1) return true;
      }
      return false;
    };

    const marginTop = 76;
    const marginBottom = this.height - 96;
    const marginSide = 20;

    // Helper to draw a crisp pill label
    const drawPillLabel = (
      text: string,
      count: number | null,
      wx: number,
      wy: number,
      style: 'selected' | 'hovered' | 'linked' | 'regular',
      force = false
    ) => {
      const pos = this.worldToScreen(wx, wy);
      if (
        pos.x < marginSide ||
        pos.x > this.width - marginSide ||
        pos.y < marginTop ||
        pos.y > marginBottom
      ) {
        return;
      }

      const isStrong = style === 'selected' || style === 'hovered' || style === 'linked';
      const fontSize = isStrong ? 12 : this.zoom >= 2.2 ? 11.5 : 11;
      ctx.font = `${isStrong ? 600 : 500} ${fontSize}px ${p.fontSans}`;
      const countText = count !== null ? `${count}` : '';
      const labelW = ctx.measureText(text).width;
      const countW = countText ? ctx.measureText(countText).width + 8 : 0;
      const padX = isStrong ? 9 : 6;
      const boxW = labelW + countW + padX * 2;
      const boxH = isStrong ? 24 : 20;
      const offsetY = style === 'selected' ? -22 : isStrong ? -18 : 0;
      const bx = pos.x - boxW / 2;
      const by = pos.y + offsetY - boxH / 2;

      if (!force && collides(bx - 4, by - 3, bx + boxW + 4, by + boxH + 3)) {
        return;
      }
      occupied.push({ x1: bx - 4, y1: by - 3, x2: bx + boxW + 4, y2: by + boxH + 3 });

      if (style === 'regular' && this.zoom < 1.9) {
        // Quiet text with subtle halo for major cities at low zoom
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.strokeStyle = p.page;
        ctx.globalAlpha = 0.85;
        ctx.strokeText(text, pos.x, pos.y);
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.fg;
        ctx.fillText(text, pos.x, pos.y);
        return;
      }

      // Rounded pill background
      const r = boxH / 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, r);

      if (style === 'selected') {
        ctx.fillStyle = p.ink;
        ctx.fill();
      } else if (style === 'hovered' || style === 'linked') {
        ctx.fillStyle = p.raised;
        ctx.fill();
        ctx.strokeStyle = style === 'hovered' ? p.fg : p.accentLine;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.raised;
        ctx.globalAlpha = 0.92;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = p.lineStrong;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Label text
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = style === 'selected' ? p.fgInverse : p.fg;
      ctx.fillText(text, bx + padX, by + boxH / 2 + 0.5);

      if (countText) {
        ctx.fillStyle = style === 'selected' ? p.accent : p.fg3;
        ctx.fillText(countText, bx + padX + labelW + 7, by + boxH / 2 + 0.5);
      }
    };

    // B. Priority 1: Selected & Hovered commune always on top
    if (this.data.selectedCommuneCode) {
      const sel = this.communeByCode.get(this.data.selectedCommuneCode);
      if (sel) {
        const count = this.data.articleCounts.get(sel.geo.code) ?? 0;
        drawPillLabel(sel.geo.name, count, sel.geo.cx, sel.geo.cy, 'selected', true);
      }
    }

    if (
      this.hoveredCommuneCode &&
      this.hoveredCommuneCode !== this.data.selectedCommuneCode
    ) {
      const hov = this.communeByCode.get(this.hoveredCommuneCode);
      if (hov) {
        const count = this.data.articleCounts.get(hov.geo.code) ?? 0;
        drawPillLabel(hov.geo.name, count, hov.geo.cx, hov.geo.cy, 'hovered', true);
      }
    }

    // C. Priority 2: Linked multi-commune targets
    if (linkedSet.size > 0) {
      for (const code of linkedSet) {
        if (code === this.data.selectedCommuneCode || code === this.hoveredCommuneCode) continue;
        const item = this.communeByCode.get(code);
        if (!item) continue;
        const count = this.data.articleCounts.get(code) ?? 0;
        const label = this.zoom < 1.8 ? (SHORT_CITY_LABELS[code] ?? item.geo.name) : item.geo.name;
        drawPillLabel(label, count, item.geo.cx, item.geo.cy, 'linked', false);
      }
    }

    // D. Priority 3: Major cities always eligible, plus zoomed-in communes sorted by article count
    const candidates: CompiledCommune[] = [];
    for (let i = 0; i < this.communes.length; i += 1) {
      const c = this.communes[i];
      if (
        c.geo.code === this.data.selectedCommuneCode ||
        c.geo.code === this.hoveredCommuneCode ||
        linkedSet.has(c.geo.code)
      ) {
        continue;
      }
      if (c.isMajor || this.zoom >= 1.45) {
        candidates.push(c);
      }
    }

    candidates.sort((a, b) => {
      if (a.isMajor !== b.isMajor) return a.isMajor ? -1 : 1;
      const ca = this.data.articleCounts.get(a.geo.code) ?? 0;
      const cb = this.data.articleCounts.get(b.geo.code) ?? 0;
      if (ca !== cb) return cb - ca;
      return b.geo.population - a.geo.population;
    });

    const maxLabels = this.zoom < 1.45 ? 12 : this.zoom < 2.2 ? 32 : 70;
    let drawn = 0;
    for (const item of candidates) {
      if (drawn >= maxLabels) break;
      const count = this.data.articleCounts.get(item.geo.code) ?? 0;
      const label =
        this.zoom < 1.8 ? (SHORT_CITY_LABELS[item.geo.code] ?? item.geo.name) : item.geo.name;
      const before = occupied.length;
      drawPillLabel(label, this.zoom >= 1.9 ? count : null, item.geo.cx, item.geo.cy, 'regular');
      if (occupied.length > before) drawn += 1;
    }

    // E. Low-zoom delegation names placed only where they do not collide with city labels
    if (this.zoom < 1.5) {
      ctx.font = `500 10.5px ${p.fontSans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.fg3;
      ctx.globalAlpha = Math.max(0, Math.min(0.75, (1.5 - this.zoom) * 1.4));
      for (const del of this.delegations) {
        if (del.labelX === undefined || del.labelY === undefined) continue;
        const pos = this.worldToScreen(del.labelX, del.labelY);
        const ly = pos.y - 22;
        if (ly < marginTop || ly > marginBottom) continue;
        const text = del.shortName ?? del.name;
        const tw = ctx.measureText(text).width;
        if (!collides(pos.x - tw / 2 - 4, ly - 8, pos.x + tw / 2 + 4, ly + 8)) {
          ctx.fillText(text, pos.x, ly);
          occupied.push({ x1: pos.x - tw / 2 - 4, y1: ly - 8, x2: pos.x + tw / 2 + 4, y2: ly + 8 });
        }
      }
      ctx.globalAlpha = 1;
    }
  }
}
