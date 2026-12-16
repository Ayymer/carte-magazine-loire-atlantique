import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { ARTICLES, type Article } from '../data/articles';
import { DELEGATIONS, type DelegationId } from '../data/loireAtlantiqueGeo';
import type { WorkspaceViewMode } from './PondChrome';

interface CommandMenuProps {
  open: boolean;
  theme: 'light' | 'dark';
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
  onSelectDelegation: (id: DelegationId) => void;
  onChangeViewMode: (mode: WorkspaceViewMode) => void;
  onStartParcours: () => void;
  onToggleTheme: () => void;
}

interface CommandItem {
  id: string;
  group: 'Actions' | 'Délégations' | 'Récits';
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  run: () => void;
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const CommandMenu: React.FC<CommandMenuProps> = ({
  open,
  theme,
  onClose,
  onSelectArticle,
  onSelectDelegation,
  onChangeViewMode,
  onStartParcours,
  onToggleTheme,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = normalize(query.trim());
    const actions: CommandItem[] = [
      {
        id: 'act-parcours',
        group: 'Actions',
        label: 'Démarrer le Parcours 10 min (3 récits phares)',
        subtitle: 'Casson, Nantes, Île Dumet — N° 195',
        icon: <Compass className="h-4 w-4 text-[var(--ds-accent-foreground)]" />,
        run: () => {
          onStartParcours();
          onClose();
        },
      },
      {
        id: 'act-map',
        group: 'Actions',
        label: 'Afficher la Carte interactive 44',
        subtitle: 'Vue carte plein cadre',
        icon: <MapIcon className="h-4 w-4 text-[var(--ds-foreground-tertiary)]" />,
        run: () => {
          onChangeViewMode('map');
          onClose();
        },
      },
      {
        id: 'act-grid',
        group: 'Actions',
        label: 'Afficher la Grille bibliothèque',
        subtitle: 'Vue galerie Pond',
        icon: <LayoutGrid className="h-4 w-4 text-[var(--ds-foreground-tertiary)]" />,
        run: () => {
          onChangeViewMode('grid');
          onClose();
        },
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair',
        subtitle: 'Apparence',
        icon:
          theme === 'light' ? (
            <Moon className="h-4 w-4 text-[var(--ds-foreground-tertiary)]" />
          ) : (
            <Sun className="h-4 w-4 text-[var(--ds-foreground-tertiary)]" />
          ),
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
    ];

    const delegations: CommandItem[] = DELEGATIONS.map((d) => ({
      id: `del-${d.id}`,
      group: 'Délégations',
      label: d.name,
      subtitle: 'Filtrer cette délégation territoriale',
      icon: <MapPin className="h-4 w-4 text-[var(--ds-accent-foreground)]" />,
      run: () => {
        onSelectDelegation(d.id);
        onClose();
      },
    }));

    const stories: CommandItem[] = ARTICLES.map((a) => ({
      id: a.id,
      group: 'Récits',
      label: a.title,
      subtitle: `${a.commune} · ${a.delegationLabel} · ${a.pinLabel}`,
      icon: <span className="h-2 w-2 rounded-full bg-[var(--ds-accent)]" />,
      run: () => {
        onSelectArticle(a);
        onClose();
      },
    }));

    const all = [...stories, ...delegations, ...actions];
    if (!q) {
      return [...actions, ...stories.slice(0, 6), ...delegations];
    }
    return all.filter((item) => normalize(`${item.label} ${item.subtitle ?? ''}`).includes(q));
  }, [
    query,
    theme,
    onClose,
    onSelectArticle,
    onSelectDelegation,
    onChangeViewMode,
    onStartParcours,
    onToggleTheme,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, items, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/28 px-4 pt-[12vh] backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu de commande rapide"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: 'var(--ds-shadow-popover)' }}
        className="animate-popover w-full max-w-[540px] overflow-hidden rounded-[12px] bg-[var(--ds-background-elevated)]"
      >
        {/* Search Header */}
        <div className="flex h-[46px] items-center gap-2.5 border-b border-[var(--ds-border-subtle)] px-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--ds-foreground-tertiary)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Aller à une commune, un récit, une délégation…"
            className="flex-1 bg-transparent text-[13.5px] text-[var(--ds-foreground-primary)] placeholder:text-[var(--ds-foreground-tertiary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="focus-ring flex h-6 w-6 items-center justify-center rounded-[6px] text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results List */}
        <div className="pond-scroll max-h-[360px] overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13px] text-[var(--ds-foreground-tertiary)]">
              Aucun résultat pour « {query} »
            </div>
          ) : (
            items.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className={`flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'bg-[var(--ds-surface-secondary)] text-[var(--ds-foreground-primary)]'
                      : 'text-[var(--ds-foreground-secondary)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[var(--ds-foreground-primary)]">
                        {item.label}
                      </p>
                      {item.subtitle && (
                        <p className="truncate text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-[var(--ds-foreground-tertiary)]">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Keyboard Footer */}
        <div className="flex items-center justify-between border-t border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3.5 py-2 text-[11px] text-[var(--ds-foreground-tertiary)]">
          <span>↑↓ naviguer · ↵ ouvrir · Échap fermer</span>
          <span>La Carte du Mag · N° 195</span>
        </div>
      </div>
    </div>
  );
};
