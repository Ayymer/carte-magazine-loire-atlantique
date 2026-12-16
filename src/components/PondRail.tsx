import React from 'react';
import {
  Archive,
  Bookmark,
  Compass,
  Headphones,
  Image as ImageIcon,
  Map as MapIcon,
  Shuffle,
} from 'lucide-react';
import type { WorkspaceViewMode } from './PondChrome';

export type RailSection = 'library' | 'map' | 'audio' | 'images' | 'saved';

interface PondRailProps {
  activeSection: RailSection;
  viewMode: WorkspaceViewMode;
  savedCount: number;
  onSelectLibrary: () => void;
  onSelectMap: () => void;
  onSelectAudio: () => void;
  onSelectImages: () => void;
  onSelectSaved: () => void;
  onStartParcours: () => void;
  onPickRandom: () => void;
}

export const PondRail: React.FC<PondRailProps> = ({
  activeSection,
  viewMode,
  savedCount,
  onSelectLibrary,
  onSelectMap,
  onSelectAudio,
  onSelectImages,
  onSelectSaved,
  onStartParcours,
  onPickRandom,
}) => {
  const items: {
    id: string;
    label: string;
    icon: React.ReactNode;
    active?: boolean;
    badge?: number;
    onClick: () => void;
  }[] = [
    {
      id: 'library',
      label: 'Bibliothèque · Tous les récits',
      icon: <Archive className="h-[16px] w-[16px]" />,
      active: activeSection === 'library' && viewMode !== 'map',
      onClick: onSelectLibrary,
    },
    {
      id: 'map',
      label: 'Carte interactive de Loire-Atlantique',
      icon: <MapIcon className="h-[16px] w-[16px]" />,
      active: activeSection === 'map' || viewMode === 'map',
      onClick: onSelectMap,
    },
    {
      id: 'audio',
      label: 'Récits audio',
      icon: <Headphones className="h-[16px] w-[16px]" />,
      active: activeSection === 'audio',
      onClick: onSelectAudio,
    },
    {
      id: 'images',
      label: 'Reportages en images',
      icon: <ImageIcon className="h-[16px] w-[16px]" />,
      active: activeSection === 'images',
      onClick: onSelectImages,
    },
    {
      id: 'saved',
      label: 'À lire plus tard (local)',
      icon: <Bookmark className="h-[16px] w-[16px]" />,
      active: activeSection === 'saved',
      badge: savedCount > 0 ? savedCount : undefined,
      onClick: onSelectSaved,
    },
  ];

  return (
    <nav
      aria-label="Navigation principale"
      className="hidden w-[44px] shrink-0 flex-col items-center gap-1.5 py-2 pl-1.5 pr-1 sm:flex"
    >
      {/* Top App Squircle Badge (Pond's iconic 33% radius squircle in Loire-Atlantique green) */}
      <button
        type="button"
        onClick={onSelectLibrary}
        title="Loire-Atlantique · La Carte du Mag (N° 195)"
        className="focus-ring flex h-[28px] w-[28px] items-center justify-center rounded-[9px] bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] shadow-xs transition-transform active:scale-95"
      >
        <svg viewBox="0 0 28 28" className="h-[17px] w-[17px]" fill="none" aria-hidden="true">
          <path
            d="M5 11.5L10.5 7L17 8.5L22.5 13L20.5 19.5L14 21.5L7.5 18.5L5 11.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="13.5" cy="14" r="2.2" fill="currentColor" />
        </svg>
      </button>

      {/* Subtle Parcours 10 min quick icon */}
      <button
        type="button"
        onClick={onStartParcours}
        title="Parcours 10 min · 3 récits phares du N° 195"
        aria-label="Démarrer le Parcours 10 min"
        className="focus-ring mt-1 flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[var(--ds-accent-foreground)] transition-colors hover:bg-[var(--ds-accent-tint)]"
      >
        <Compass className="h-[16px] w-[16px]" />
      </button>

      <hr className="my-1 h-px w-5 border-0 bg-[var(--ds-border-strong)]" />

      {/* Main Rail Items */}
      <div className="flex flex-1 flex-col items-center gap-1">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            title={item.label}
            aria-label={item.label}
            aria-current={item.active ? 'page' : undefined}
            className={`focus-ring relative flex h-[30px] w-[30px] items-center justify-center rounded-[8px] transition-colors ${
              item.active
                ? 'bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_var(--ds-border-subtle)]'
                : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
            }`}
          >
            {item.icon}
            {item.badge !== undefined && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--ds-accent)] px-1 text-[9px] font-semibold text-[var(--ds-accent-contrast)]">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bottom Random discovery button + Issue stamp */}
      <div className="flex flex-col items-center gap-1.5 pb-1">
        <button
          type="button"
          onClick={onPickRandom}
          title="Découvrir un récit au hasard"
          aria-label="Découvrir un récit au hasard"
          className="focus-ring flex h-[30px] w-[30px] items-center justify-center rounded-[8px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
        >
          <Shuffle className="h-[15px] w-[15px]" />
        </button>
        <span
          title="Loire-Atlantique, le magazine du Département — N° 195 · Nov–Déc 2026"
          className="font-mono-pond text-[9.5px] font-medium text-[var(--ds-foreground-tertiary)]"
        >
          195
        </span>
      </div>
    </nav>
  );
};
