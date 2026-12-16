import React from 'react';
import {
  Archive,
  Bike,
  Bookmark,
  BookOpen,
  Clock,
  Compass,
  Folder,
  Headphones,
  HeartHandshake,
  Image as ImageIcon,
  Landmark,
  MapPin,
  Shuffle,
  Sparkles,
  Trees,
  UserRound,
} from 'lucide-react';
import { ARTICLES, CATEGORIES, type CategoryId, type FormatFilter } from '../data/articles';
import { DELEGATIONS, type DelegationId } from '../data/loireAtlantiqueGeo';

interface PondSidebarProps {
  activeCategory: CategoryId;
  selectedDelegation: DelegationId | null;
  formatFilter: FormatFilter;
  savedOnly: boolean;
  savedCount: number;
  countsByDelegation: Record<DelegationId, number>;
  countsByCategory: Record<CategoryId, number>;
  onResetAll: () => void;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectDelegation: (id: DelegationId | null) => void;
  onSelectFormat: (fmt: FormatFilter) => void;
  onToggleSavedOnly: (enabled: boolean) => void;
  onStartParcours: () => void;
  onPickRandom: () => void;
  onAfterMobileSelect?: () => void;
}

const RUBRIQUE_ICONS: Partial<Record<CategoryId, React.ReactNode>> = {
  'grand-dossier': <BookOpen className="h-[14px] w-[14px]" />,
  'pres-de-chez-vous': <MapPin className="h-[14px] w-[14px]" />,
  mobilite: <Bike className="h-[14px] w-[14px]" />,
  'nature-littoral': <Trees className="h-[14px] w-[14px]" />,
  'enfance-solidarites': <HeartHandshake className="h-[14px] w-[14px]" />,
  portrait: <UserRound className="h-[14px] w-[14px]" />,
  'vos-initiatives': <Sparkles className="h-[14px] w-[14px]" />,
  'cest-vote': <Landmark className="h-[14px] w-[14px]" />,
};

export const PondSidebar: React.FC<PondSidebarProps> = ({
  activeCategory,
  selectedDelegation,
  formatFilter,
  savedOnly,
  savedCount,
  countsByDelegation,
  countsByCategory,
  onResetAll,
  onSelectCategory,
  onSelectDelegation,
  onSelectFormat,
  onToggleSavedOnly,
  onStartParcours,
  onPickRandom,
  onAfterMobileSelect,
}) => {
  const isAllActive =
    !selectedDelegation && activeCategory === 'tout' && formatFilter === 'tous' && !savedOnly;

  const shortReadingCount = ARTICLES.filter((a) => a.format === 'lecture-courte').length;
  const imagesCount = ARTICLES.filter((a) => a.format === 'en-images').length;

  const wrap = (fn: () => void) => () => {
    fn();
    onAfterMobileSelect?.();
  };

  const rowClass = (active: boolean) =>
    `focus-ring group flex h-[30px] w-full items-center justify-between gap-2 rounded-[7px] px-2 text-left text-[13px] transition-colors ${
      active
        ? 'bg-[var(--ds-surface-secondary)] font-medium text-[var(--ds-foreground-primary)]'
        : 'font-normal text-[var(--ds-foreground-secondary)] hover:bg-[var(--ds-surface-primary)] hover:text-[var(--ds-foreground-primary)]'
    }`;

  return (
    <aside
      aria-label="Bibliothèque du magazine"
      className="flex h-full w-[228px] shrink-0 flex-col border-r border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)]"
    >
      {/* Sticky Pond Header (44px) */}
      <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-[var(--ds-border-subtle)] px-3.5">
        <span className="text-[13px] font-medium text-[var(--ds-foreground-primary)]">
          La Carte du Mag
        </span>
        <span className="font-mono-pond rounded-[5px] bg-[var(--ds-accent-tint)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--ds-accent-foreground)]">
          N° 195
        </span>
      </div>

      {/* Scrollable Sidebar Body */}
      <div className="pond-scroll flex-1 overflow-y-auto px-2 py-2.5">
        {/* Primary Library Views */}
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={wrap(onResetAll)}
            className={rowClass(isAllActive)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Archive className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">Tous les récits</span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
              {ARTICLES.length}
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(onStartParcours)}
            className={rowClass(false)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Compass className="h-[14px] w-[14px] shrink-0 text-[var(--ds-accent-foreground)]" />
              <span className="truncate text-[var(--ds-accent-foreground)] font-medium">
                Parcours 10 min
              </span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-accent-foreground)]">
              3
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(() => {
              onToggleSavedOnly(false);
              onSelectDelegation(null);
              onSelectCategory('tout');
              onSelectFormat('lecture-courte');
            })}
            className={rowClass(formatFilter === 'lecture-courte' && !savedOnly && !selectedDelegation)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Clock className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">Lecture courte</span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
              {shortReadingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(() => {
              onToggleSavedOnly(false);
              onSelectDelegation(null);
              onSelectFormat('tous');
              onSelectCategory('audio');
            })}
            className={rowClass(activeCategory === 'audio' && !savedOnly)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Headphones className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">Audio disponible</span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
              {countsByCategory.audio}
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(() => {
              onToggleSavedOnly(false);
              onSelectDelegation(null);
              onSelectCategory('tout');
              onSelectFormat('en-images');
            })}
            className={rowClass(formatFilter === 'en-images' && !savedOnly)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <ImageIcon className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">En images</span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
              {imagesCount}
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(onPickRandom)}
            className={rowClass(false)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Shuffle className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">Au hasard</span>
            </span>
          </button>

          <button
            type="button"
            onClick={wrap(() => {
              onSelectDelegation(null);
              onSelectCategory('tout');
              onSelectFormat('tous');
              onToggleSavedOnly(!savedOnly);
            })}
            className={rowClass(savedOnly)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Bookmark className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <span className="truncate">À lire</span>
            </span>
            <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
              {savedCount}
            </span>
          </button>
        </div>

        {/* Section: 6 Délégations Territoriales (Pond "Smart Folders" rhythm) */}
        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between px-2">
            <span className="text-[11.5px] font-medium text-[var(--ds-foreground-tertiary)]">
              Délégations (44)
            </span>
            {selectedDelegation && (
              <button
                type="button"
                onClick={() => onSelectDelegation(null)}
                className="text-[11px] text-[var(--ds-accent-foreground)] hover:underline"
              >
                Tout
              </button>
            )}
          </div>
          <div className="space-y-0.5">
            {DELEGATIONS.map((del) => {
              const active = selectedDelegation === del.id;
              return (
                <button
                  key={del.id}
                  type="button"
                  onClick={wrap(() => {
                    onToggleSavedOnly(false);
                    onSelectDelegation(active ? null : del.id);
                  })}
                  className={rowClass(active)}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                        active ? 'bg-[var(--ds-accent)]' : 'bg-[#7B9A85]'
                      }`}
                    />
                    <span className="truncate">{del.name}</span>
                  </span>
                  <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                    {countsByDelegation[del.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: Rubriques (Pond "Folders" rhythm) */}
        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between px-2">
            <span className="text-[11.5px] font-medium text-[var(--ds-foreground-tertiary)]">
              Rubriques
            </span>
            {activeCategory !== 'tout' && (
              <button
                type="button"
                onClick={() => onSelectCategory('tout')}
                className="text-[11px] text-[var(--ds-accent-foreground)] hover:underline"
              >
                Tout
              </button>
            )}
          </div>
          <div className="space-y-0.5">
            {CATEGORIES.filter((c) => c.id !== 'tout' && c.id !== 'audio').map((cat) => {
              const active = activeCategory === cat.id && !savedOnly;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={wrap(() => {
                    onToggleSavedOnly(false);
                    onSelectFormat('tous');
                    onSelectCategory(active ? 'tout' : cat.id);
                  })}
                  className={rowClass(active)}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-[var(--ds-foreground-tertiary)]">
                      {RUBRIQUE_ICONS[cat.id] ?? <Folder className="h-[14px] w-[14px]" />}
                    </span>
                    <span className="truncate">{cat.label}</span>
                  </span>
                  <span className="tabular-nums-pond text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                    {countsByCategory[cat.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subtle Public-Service Footer */}
      <div className="border-t border-[var(--ds-border-subtle)] px-3.5 py-2 text-[11px] leading-[15px] text-[var(--ds-foreground-tertiary)]">
        <span className="font-medium text-[var(--ds-foreground-secondary)]">Nov–Déc 2026</span> · Sans compte ni traceur
      </div>
    </aside>
  );
};
