import React from 'react';
import {
  Bike,
  Bookmark,
  BookOpen,
  Headphones,
  HeartHandshake,
  Landmark,
  LayoutGrid,
  MapPin,
  Sparkles,
  Trees,
  UserRound,
  X,
} from 'lucide-react';
import { CATEGORIES, type CategoryId, type FormatFilter } from '../data/articles';
import { DELEGATIONS, type DelegationId } from '../data/loireAtlantiqueGeo';

interface CategoryStripProps {
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedDelegation: DelegationId | null;
  onClearDelegation: () => void;
  searchQuery: string;
  onClearSearch: () => void;
  formatFilter: FormatFilter;
  onClearFormat: () => void;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  resultCount: number;
  onResetAll: () => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  tout: <LayoutGrid className="h-[18px] w-[18px]" />,
  'grand-dossier': <BookOpen className="h-[18px] w-[18px]" />,
  'pres-de-chez-vous': <MapPin className="h-[18px] w-[18px]" />,
  mobilite: <Bike className="h-[18px] w-[18px]" />,
  'nature-littoral': <Trees className="h-[18px] w-[18px]" />,
  'enfance-solidarites': <HeartHandshake className="h-[18px] w-[18px]" />,
  portrait: <UserRound className="h-[18px] w-[18px]" />,
  'vos-initiatives': <Sparkles className="h-[18px] w-[18px]" />,
  'cest-vote': <Landmark className="h-[18px] w-[18px]" />,
  audio: <Headphones className="h-[18px] w-[18px]" />,
};

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  activeCategory,
  onSelectCategory,
  selectedDelegation,
  onClearDelegation,
  searchQuery,
  onClearSearch,
  formatFilter,
  onClearFormat,
  savedOnly,
  onToggleSavedOnly,
  savedCount,
  resultCount,
  onResetAll,
}) => {
  const delegationName = selectedDelegation
    ? DELEGATIONS.find((d) => d.id === selectedDelegation)?.name
    : null;

  const hasActiveFilters =
    activeCategory !== 'tout' ||
    Boolean(selectedDelegation) ||
    Boolean(searchQuery.trim()) ||
    formatFilter !== 'tous' ||
    savedOnly;

  const formatLabel =
    formatFilter === 'lecture-courte'
      ? 'Lecture courte'
      : formatFilter === 'audio'
        ? 'Audio'
        : formatFilter === 'en-images'
          ? 'En images'
          : '';

  return (
    <div className="border-b border-[#DDE7DF] bg-white">
      {/* Airbnb horizontal icon strip */}
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="Rubriques du magazine"
          className="no-scrollbar flex items-center gap-6 overflow-x-auto pt-2.5 sm:gap-8"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id && !savedOnly;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  if (savedOnly) onToggleSavedOnly();
                  onSelectCategory(cat.id);
                }}
                className={`focus-ring group relative flex shrink-0 flex-col items-center gap-1.5 pb-2.5 text-[12px] transition-colors ${
                  active
                    ? 'font-semibold text-[#1F5A38]'
                    : 'font-medium text-[#4B6355] hover:text-[#14261C]'
                }`}
              >
                <span
                  className={`transition-transform duration-150 group-hover:scale-105 ${
                    active ? 'text-[#1F5A38]' : 'text-[#4B6355] group-hover:text-[#14261C]'
                  }`}
                >
                  {CATEGORY_ICONS[cat.id]}
                </span>
                <span className="whitespace-nowrap">{cat.label}</span>
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full transition-all ${
                    active
                      ? 'bg-[#1F5A38] opacity-100'
                      : 'bg-[#7B9A85]/40 opacity-0 group-hover:opacity-100'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact active-filter summary bar */}
      <div className="border-t border-[#DDE7DF]/70 bg-[#F7FAF8]">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="font-semibold text-[#14261C]">
              {resultCount} {resultCount > 1 ? 'articles' : 'article'}{' '}
              <span className="font-normal text-[#4B6355]">
                {delegationName ? `en ${delegationName}` : 'en Loire-Atlantique'}
              </span>
            </span>

            {/* Active removable chips */}
            {delegationName && (
              <button
                type="button"
                onClick={onClearDelegation}
                className="focus-ring inline-flex items-center gap-1 rounded-full border border-[#1F5A38]/25 bg-[#E8F3EB] px-2.5 py-0.5 text-[12px] font-medium text-[#1F5A38] hover:bg-[#D7E9DC]"
              >
                {delegationName}
                <X className="h-3 w-3" />
              </button>
            )}

            {activeCategory !== 'tout' && (
              <button
                type="button"
                onClick={() => onSelectCategory('tout')}
                className="focus-ring inline-flex items-center gap-1 rounded-full border border-[#1F5A38]/25 bg-[#E8F3EB] px-2.5 py-0.5 text-[12px] font-medium text-[#1F5A38] hover:bg-[#D7E9DC]"
              >
                {CATEGORIES.find((c) => c.id === activeCategory)?.label}
                <X className="h-3 w-3" />
              </button>
            )}

            {formatFilter !== 'tous' && (
              <button
                type="button"
                onClick={onClearFormat}
                className="focus-ring inline-flex items-center gap-1 rounded-full border border-[#1F5A38]/25 bg-[#E8F3EB] px-2.5 py-0.5 text-[12px] font-medium text-[#1F5A38] hover:bg-[#D7E9DC]"
              >
                {formatLabel}
                <X className="h-3 w-3" />
              </button>
            )}

            {searchQuery.trim() && (
              <button
                type="button"
                onClick={onClearSearch}
                className="focus-ring inline-flex items-center gap-1 rounded-full border border-[#1F5A38]/25 bg-[#E8F3EB] px-2.5 py-0.5 text-[12px] font-medium text-[#1F5A38] hover:bg-[#D7E9DC]"
              >
                « {searchQuery.trim()} »
                <X className="h-3 w-3" />
              </button>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetAll}
                className="focus-ring text-[12px] font-medium text-[#4B6355] underline decoration-[#7B9A85] underline-offset-2 hover:text-[#1F5A38]"
              >
                Réinitialiser
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Local bookmarks toggle (no account needed) */}
            {savedCount > 0 && (
              <button
                type="button"
                onClick={onToggleSavedOnly}
                className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  savedOnly
                    ? 'border-[#1F5A38] bg-[#1F5A38] text-white'
                    : 'border-[#DDE7DF] bg-white text-[#14261C] hover:border-[#1F5A38]/40'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5 fill-current" />
                À lire ({savedCount})
              </button>
            )}
            <span className="hidden text-[12px] text-[#4B6355] md:inline">
              Édition datée · Sans compte ni traceur
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
