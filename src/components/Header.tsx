import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, Compass, Headphones, Image, MapPin, Search, X } from 'lucide-react';
import type { FormatFilter } from '../data/articles';
import { DELEGATIONS, type DelegationId } from '../data/loireAtlantiqueGeo';

interface HeaderProps {
  selectedDelegation: DelegationId | null;
  onSelectDelegation: (id: DelegationId | null) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  formatFilter: FormatFilter;
  onFormatFilterChange: (f: FormatFilter) => void;
  onStartParcours: () => void;
  articleCountsByDelegation: Record<DelegationId, number>;
}

const FORMAT_OPTIONS: { id: FormatFilter; label: string; description: string; icon: React.ReactNode }[] = [
  {
    id: 'tous',
    label: 'Tous les formats',
    description: 'Récits, réponses pratiques, audio et photos',
    icon: <BookOpen className="h-4 w-4 text-[#1F5A38]" />,
  },
  {
    id: 'lecture-courte',
    label: 'Lecture courte',
    description: 'Articles courts de 2 à 3 minutes',
    icon: <BookOpen className="h-4 w-4 text-[#1F5A38]" />,
  },
  {
    id: 'audio',
    label: 'Audio',
    description: 'Versions écoutables avec transcription',
    icon: <Headphones className="h-4 w-4 text-[#1F5A38]" />,
  },
  {
    id: 'en-images',
    label: 'En images',
    description: 'Reportages nature et patrimoine',
    icon: <Image className="h-4 w-4 text-[#1F5A38]" />,
  },
];

export const Header: React.FC<HeaderProps> = ({
  selectedDelegation,
  onSelectDelegation,
  searchQuery,
  onSearchQueryChange,
  formatFilter,
  onFormatFilterChange,
  onStartParcours,
  articleCountsByDelegation,
}) => {
  const [openMenu, setOpenMenu] = useState<'where' | 'format' | null>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const currentDelegationName = selectedDelegation
    ? DELEGATIONS.find((d) => d.id === selectedDelegation)?.name ?? 'Loire-Atlantique'
    : 'Partout en 44';

  const currentFormatLabel =
    formatFilter === 'tous'
      ? 'Tous'
      : formatFilter === 'lecture-courte'
        ? 'Lecture courte'
        : formatFilter === 'audio'
          ? 'Audio'
          : 'En images';

  const hasAnySearchFilter = Boolean(selectedDelegation || searchQuery.trim() || formatFilter !== 'tous');

  return (
    <header className="border-b border-[#DDE7DF] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-4 lg:py-3.5">
        {/* Left: Editorial Mark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectDelegation(null);
            onSearchQueryChange('');
            onFormatFilterChange('tous');
          }}
          className="focus-ring group flex shrink-0 items-center gap-2.5 rounded-xl py-0.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F5A38] text-white shadow-xs transition-colors group-hover:bg-[#164229]">
            <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M5 11.5L10.5 7L17 8.5L22.5 13L20.5 19.5L14 21.5L7.5 18.5L5 11.5Z"
                fill="#E8F3EB"
                fillOpacity="0.24"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <circle cx="13.5" cy="14" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <div className="flex flex-col leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-editorial text-[17px] font-semibold tracking-[-0.01em] text-[#14261C] sm:text-[18px]">
                Loire-Atlantique
              </span>
              <span className="hidden rounded-full bg-[#E8F3EB] px-2 py-0.5 text-[11px] font-medium text-[#1F5A38] xl:inline-flex">
                N° 195 · Nov–Déc 2026
              </span>
            </div>
            <span className="text-[12px] text-[#4B6355]">
              La Carte du Mag <span className="xl:hidden">· N° 195</span>
            </span>
          </div>
        </a>

        {/* Right on mobile: Parcours 10 min button */}
        <div className="flex items-center lg:order-3">
          <button
            type="button"
            onClick={onStartParcours}
            className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#DDE7DF] bg-[#F7FAF8] px-3.5 py-2 text-[13px] font-medium text-[#14261C] transition-all hover:border-[#1F5A38]/40 hover:bg-[#E8F3EB] hover:text-[#1F5A38]"
          >
            <Compass className="h-4 w-4 text-[#1F5A38]" />
            <span className="hidden sm:inline">Parcours 10 min</span>
            <span className="sm:hidden">10 min</span>
            <span className="rounded-full bg-[#1F5A38] px-1.5 py-0.5 text-[11px] font-semibold text-white">
              3
            </span>
          </button>
        </div>

        {/* Center: Airbnb-style elevated 3-segment search pill */}
        <div
          ref={pillRef}
          className="relative order-3 w-full lg:order-2 lg:mx-2 lg:max-w-[660px] lg:flex-1"
        >
          <div className="flex items-center rounded-full border border-[#DDE7DF] bg-white p-1.5 shadow-[0_2px_10px_rgba(20,38,28,0.06)] transition-shadow hover:shadow-[0_4px_16px_rgba(20,38,28,0.09)]">
            {/* Segment 1: Où ? */}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'where' ? null : 'where')}
              aria-expanded={openMenu === 'where'}
              className={`focus-ring flex min-w-0 flex-1 items-center justify-between gap-1.5 rounded-full px-3.5 py-1.5 text-left transition-colors ${
                openMenu === 'where' ? 'bg-[#E8F3EB]' : 'hover:bg-[#F7FAF8]'
              }`}
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#4B6355]">
                  Où ?
                </span>
                <span className="block truncate text-[13px] font-semibold text-[#14261C]">
                  {currentDelegationName}
                </span>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#4B6355] transition-transform ${
                  openMenu === 'where' ? 'rotate-180 text-[#1F5A38]' : ''
                }`}
              />
            </button>

            <span className="h-6 w-px shrink-0 bg-[#DDE7DF]" aria-hidden="true" />

            {/* Segment 2: Sujet ou question */}
            <div
              onClick={() => {
                setOpenMenu(null);
                searchInputRef.current?.focus();
              }}
              className="flex min-w-0 flex-[1.35] cursor-text items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors hover:bg-[#F7FAF8]"
            >
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="mag-search-input"
                  className="block cursor-text text-[10px] font-semibold uppercase tracking-wider text-[#4B6355]"
                >
                  Sujet ou question
                </label>
                <input
                  ref={searchInputRef}
                  id="mag-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Casson, vélo, collège, oiseaux…"
                  className="w-full bg-transparent text-[13px] font-medium text-[#14261C] placeholder:font-normal placeholder:text-[#4B6355]/75 focus:outline-none"
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSearchQueryChange('');
                  }}
                  aria-label="Effacer la recherche"
                  className="focus-ring rounded-full p-0.5 text-[#4B6355] hover:bg-[#DDE7DF] hover:text-[#14261C]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <span className="hidden h-6 w-px shrink-0 bg-[#DDE7DF] sm:block" aria-hidden="true" />

            {/* Segment 3: Format */}
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'format' ? null : 'format')}
              aria-expanded={openMenu === 'format'}
              className={`focus-ring hidden min-w-0 flex-[0.85] items-center justify-between gap-1.5 rounded-full px-3.5 py-1.5 text-left transition-colors sm:flex ${
                openMenu === 'format' ? 'bg-[#E8F3EB]' : 'hover:bg-[#F7FAF8]'
              }`}
            >
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#4B6355]">
                  Format
                </span>
                <span className="block truncate text-[13px] font-semibold text-[#14261C]">
                  {currentFormatLabel}
                </span>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#4B6355] transition-transform ${
                  openMenu === 'format' ? 'rotate-180 text-[#1F5A38]' : ''
                }`}
              />
            </button>

            {/* Circular Forest Green Search / Reset action */}
            <button
              type="button"
              onClick={() => {
                if (hasAnySearchFilter && openMenu === null) {
                  searchInputRef.current?.focus();
                } else {
                  setOpenMenu(null);
                  searchInputRef.current?.focus();
                }
              }}
              aria-label="Rechercher dans la carte du magazine"
              className="focus-ring ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1F5A38] text-white shadow-xs transition-colors hover:bg-[#164229]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>

          {/* Popover: Où ? (6 Délégations) */}
          {openMenu === 'where' && (
            <div
              role="dialog"
              aria-label="Choisir une délégation territoriale"
              className="animate-popover absolute left-0 top-[calc(100%+10px)] z-50 w-full max-w-[380px] rounded-2xl border border-[#DDE7DF] bg-white p-3 shadow-[0_14px_38px_rgba(20,38,28,0.14)]"
            >
              <div className="mb-2 flex items-center justify-between px-2 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4B6355]">
                  6 délégations territoriales
                </span>
                {selectedDelegation && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDelegation(null);
                      setOpenMenu(null);
                    }}
                    className="text-[12px] font-medium text-[#1F5A38] hover:underline"
                  >
                    Tout voir
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectDelegation(null);
                    setOpenMenu(null);
                  }}
                  className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                    selectedDelegation === null
                      ? 'bg-[#E8F3EB] font-semibold text-[#1F5A38]'
                      : 'text-[#14261C] hover:bg-[#F7FAF8]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#1F5A38]" />
                    Toute la Loire-Atlantique (44)
                  </span>
                  <span className="text-[12px] text-[#4B6355]">12 récits</span>
                </button>
                {DELEGATIONS.map((del) => {
                  const active = selectedDelegation === del.id;
                  const count = articleCountsByDelegation[del.id] ?? 0;
                  return (
                    <button
                      key={del.id}
                      type="button"
                      onClick={() => {
                        onSelectDelegation(active ? null : del.id);
                        setOpenMenu(null);
                      }}
                      className={`focus-ring flex items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                        active
                          ? 'bg-[#E8F3EB] font-semibold text-[#1F5A38]'
                          : 'text-[#14261C] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? 'bg-[#1F5A38]' : 'bg-[#7B9A85]'
                          }`}
                        />
                        {del.name}
                      </span>
                      <span className="text-[12px] text-[#4B6355]">
                        {count} {count > 1 ? 'récits' : 'récit'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Popover: Format */}
          {openMenu === 'format' && (
            <div
              role="dialog"
              aria-label="Choisir un format de lecture"
              className="animate-popover absolute right-0 top-[calc(100%+10px)] z-50 w-full max-w-[320px] rounded-2xl border border-[#DDE7DF] bg-white p-2.5 shadow-[0_14px_38px_rgba(20,38,28,0.14)]"
            >
              <div className="mb-1.5 px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#4B6355]">
                Format souhaité
              </div>
              <div className="space-y-1">
                {FORMAT_OPTIONS.map((opt) => {
                  const active = formatFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onFormatFilterChange(opt.id);
                        setOpenMenu(null);
                      }}
                      className={`focus-ring flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        active ? 'bg-[#E8F3EB]' : 'hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F2F7F3]">
                        {opt.icon}
                      </span>
                      <div>
                        <span
                          className={`block text-[13px] ${
                            active ? 'font-semibold text-[#1F5A38]' : 'font-medium text-[#14261C]'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="block text-[12px] text-[#4B6355]">{opt.description}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
