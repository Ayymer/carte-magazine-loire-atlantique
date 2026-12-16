import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  Compass,
  LayoutGrid,
  Map as MapIcon,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  Sun,
} from 'lucide-react';

export type WorkspaceViewMode = 'grid' | 'split' | 'map';

interface PondChromeProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  breadcrumbLabel: string;
  breadcrumbCount: number;
  viewMode: WorkspaceViewMode;
  onViewModeChange: (mode: WorkspaceViewMode) => void;
  onOpenCommandMenu: () => void;
  onStartParcours: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const PondChrome: React.FC<PondChromeProps> = ({
  sidebarOpen,
  onToggleSidebar,
  inspectorOpen,
  onToggleInspector,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  breadcrumbLabel,
  breadcrumbCount,
  viewMode,
  onViewModeChange,
  onOpenCommandMenu,
  onStartParcours,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="flex h-[42px] shrink-0 select-none items-center justify-between gap-2 px-3 text-[13px] text-[var(--ds-foreground-secondary)]">
      {/* Left: Window controls + History + Quick Actions + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-1">
        {/* Subtle decorative desktop traffic lights on lg+ (Pond frameless aesthetic) */}
        <div className="mr-2.5 hidden items-center gap-[7px] lg:flex" aria-hidden="true">
          <span className="h-[11px] w-[11px] rounded-full bg-[var(--ds-border-strong)]" />
          <span className="h-[11px] w-[11px] rounded-full bg-[var(--ds-border-strong)]" />
          <span className="h-[11px] w-[11px] rounded-full bg-[var(--ds-border-strong)]" />
        </div>

        {/* Toggle Left Sidebar */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Masquer la barre latérale' : 'Afficher la barre latérale'}
          aria-pressed={sidebarOpen}
          title="Barre latérale"
          className={`focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors ${
            sidebarOpen
              ? 'text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-secondary)]'
              : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
          }`}
        >
          <PanelLeft className="h-[15px] w-[15px]" />
        </button>

        {/* History Back / Forward */}
        <div className="hidden items-center gap-0.5 sm:flex">
          <button
            type="button"
            onClick={onGoBack}
            disabled={!canGoBack}
            aria-label="Vue précédente"
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ArrowLeft className="h-[14px] w-[14px]" />
          </button>
          <button
            type="button"
            onClick={onGoForward}
            disabled={!canGoForward}
            aria-label="Vue suivante"
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ArrowRight className="h-[14px] w-[14px]" />
          </button>
        </div>

        <span className="mx-1 hidden h-3.5 w-px bg-[var(--ds-border-subtle)] sm:block" aria-hidden="true" />

        {/* Command Palette Trigger (⌘K) */}
        <button
          type="button"
          onClick={onOpenCommandMenu}
          aria-label="Recherche rapide (⌘K)"
          title="Recherche rapide (⌘K)"
          className="focus-ring flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[12px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
        >
          <Search className="h-[14px] w-[14px]" />
          <kbd className="font-mono-pond hidden rounded bg-[var(--ds-surface-secondary)] px-1 py-0.5 text-[10px] text-[var(--ds-foreground-tertiary)] md:inline">
            ⌘K
          </kbd>
        </button>

        {/* Parcours 10 min Quick Trigger */}
        <button
          type="button"
          onClick={onStartParcours}
          title="Démarrer le Parcours 10 min (3 récits phares du N° 195)"
          className="focus-ring inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[12px] font-medium text-[var(--ds-accent-foreground)] transition-colors hover:bg-[var(--ds-accent-tint)]"
        >
          <Compass className="h-[14px] w-[14px]" />
          <span className="hidden sm:inline">Parcours 10 min</span>
          <span className="rounded-full bg-[var(--ds-accent)] px-1.5 text-[10px] font-semibold text-[var(--ds-accent-contrast)]">
            3
          </span>
        </button>

        <span className="mx-1 hidden h-3.5 w-px bg-[var(--ds-border-subtle)] md:block" aria-hidden="true" />

        {/* Active View Breadcrumb (Pond style) */}
        <div className="hidden min-w-0 items-center gap-1.5 pl-0.5 md:flex">
          <span className="truncate text-[13px] font-medium text-[var(--ds-foreground-primary)]">
            {breadcrumbLabel}
          </span>
          <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
            {breadcrumbCount}
          </span>
        </div>
      </div>

      {/* Right: View Mode Switcher + Theme + Right Inspector Toggle */}
      <div className="flex shrink-0 items-center gap-1.5">
        {/* Pond-style compact segmented switcher: Grille / Mixte / Carte */}
        <div
          role="group"
          aria-label="Mode d'affichage"
          className="flex items-center rounded-[8px] bg-[var(--ds-surface-secondary)] p-[2px]"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-pressed={viewMode === 'grid'}
            title="Vue Grille"
            className={`focus-ring inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[11.5px] font-medium transition-all ${
              viewMode === 'grid'
                ? 'bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Grille</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('split')}
            aria-pressed={viewMode === 'split'}
            title="Vue Mixte (Grille + Carte)"
            className={`focus-ring hidden h-6 items-center gap-1 rounded-[6px] px-2 text-[11.5px] font-medium transition-all lg:inline-flex ${
              viewMode === 'split'
                ? 'bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Mixte</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            aria-pressed={viewMode === 'map'}
            title="Vue Carte 44"
            className={`focus-ring inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[11.5px] font-medium transition-all ${
              viewMode === 'map'
                ? 'bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Carte 44</span>
          </button>
        </div>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
          title={theme === 'light' ? 'Thème sombre' : 'Thème clair'}
          className="focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
        >
          {theme === 'light' ? <Moon className="h-[14px] w-[14px]" /> : <Sun className="h-[14px] w-[14px]" />}
        </button>

        {/* Toggle Right Inspector (desktop split pane) */}
        <button
          type="button"
          onClick={onToggleInspector}
          aria-label={inspectorOpen ? "Masquer l'inspecteur" : "Afficher l'inspecteur"}
          aria-pressed={inspectorOpen}
          title="Inspecteur d'article"
          className={`focus-ring hidden h-7 w-7 items-center justify-center rounded-[7px] transition-colors lg:flex ${
            inspectorOpen
              ? 'text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-secondary)]'
              : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
          }`}
        >
          <PanelRight className="h-[15px] w-[15px]" />
        </button>
      </div>
    </header>
  );
};
