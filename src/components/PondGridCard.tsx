import React from 'react';
import { Bookmark, Compass, Headphones, Image as ImageIcon, Sparkles, Clock } from 'lucide-react';
import type { Article } from '../data/articles';
import { EditorialArtwork } from './EditorialArtwork';

interface PondGridCardProps {
  article: Article;
  isSelected: boolean;
  isHovered: boolean;
  isBookmarked: boolean;
  compact?: boolean;
  onSelect: () => void;
  onOpenReader: () => void;
  onHoverChange: (hovered: boolean) => void;
  onToggleBookmark: (e: React.MouseEvent) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

export const PondGridCard: React.FC<PondGridCardProps> = ({
  article,
  isSelected,
  isHovered,
  isBookmarked,
  compact = false,
  onSelect,
  onOpenReader,
  onHoverChange,
  onToggleBookmark,
  cardRef,
}) => {
  const badgeText =
    article.pinTone === 'audio'
      ? 'AUDIO'
      : article.pinTone === 'images'
        ? 'IMAGES'
        : article.pinTone === 'pratique'
          ? 'PRATIQUE'
          : `${article.readingMinutes} MIN`;

  return (
    <article
      ref={cardRef}
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      aria-label={`${article.title} — ${article.commune} (${article.delegationLabel})`}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onClick={onSelect}
      onDoubleClick={onOpenReader}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onOpenReader();
        } else if (e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className="focus-ring group flex cursor-pointer flex-col rounded-[10px] outline-none"
    >
      {/* Pond-signature rounded thumbnail frame with selection ring */}
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-[9px] bg-[#F2F7F3] transition-all duration-150 ${
          isSelected
            ? 'ring-[2px] ring-[var(--ds-accent)] ring-offset-[2px] ring-offset-[var(--ds-background-primary)]'
            : isHovered
              ? 'ring-[1px] ring-[var(--ds-border-strong)]'
              : 'ring-[1px] ring-[var(--ds-border-subtle)]'
        }`}
      >
        <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
          <EditorialArtwork variant={article.illustration} />
        </div>

        {/* Top-left Pond format pill badge (e.g. "3 MIN", "AUDIO", "IMAGES", "PRATIQUE") */}
        <span
          className="font-mono-pond pointer-events-none absolute left-2 top-2 rounded-[5px] px-1.5 py-[2px] text-[9.5px] font-medium tracking-[0.04em] backdrop-blur-xs"
          style={{
            backgroundColor: 'var(--ds-media-badge-bg)',
            color: 'var(--ds-media-badge-fg)',
          }}
        >
          {badgeText}
        </span>

        {/* Top-right hover / active bookmark button */}
        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? 'Retirer de À lire' : 'Ajouter à À lire'}
          aria-pressed={isBookmarked}
          className={`focus-ring absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-[6px] backdrop-blur-xs transition-all ${
            isBookmarked
              ? 'bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] opacity-100'
              : 'bg-black/45 text-white opacity-0 hover:bg-black/65 group-hover:opacity-100'
          }`}
        >
          <Bookmark className={`h-3 w-3 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom-right Pond-style source/category tiny badge */}
        <span
          title={article.isFlagship ? 'Parcours 10 min · Récit phare N° 195' : article.rubrique}
          className="pointer-events-none absolute bottom-2 right-2 flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-white/95 text-[#1F5A38] shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
        >
          {article.isFlagship ? (
            <Compass className="h-3 w-3" />
          ) : article.pinTone === 'audio' ? (
            <Headphones className="h-3 w-3" />
          ) : article.pinTone === 'images' ? (
            <ImageIcon className="h-3 w-3" />
          ) : article.pinTone === 'pratique' ? (
            <Sparkles className="h-3 w-3" />
          ) : (
            <Clock className="h-3 w-3" />
          )}
        </span>
      </div>

      {/* Pond-signature centered 2-line caption below frame */}
      <div className={`px-1 text-center ${compact ? 'mt-1.5' : 'mt-2'}`}>
        <h3
          className={`truncate text-[12px] leading-[16px] font-medium transition-colors ${
            isSelected
              ? 'text-[var(--ds-accent-foreground)]'
              : 'text-[var(--ds-foreground-primary)]'
          }`}
          title={article.title}
        >
          {article.title}
        </h3>
        <p className="mt-[1px] truncate text-[11px] leading-[15px] text-[var(--ds-foreground-tertiary)]">
          {article.commune} · {article.issueNumber}
        </p>
      </div>
    </article>
  );
};
