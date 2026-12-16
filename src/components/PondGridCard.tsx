import React from 'react';
import type { Article } from '../data/articles';

interface PondGridCardProps {
  article: Article;
  isHovered: boolean;
  onOpen: () => void;
  onHoverChange: (hovered: boolean) => void;
}

export const PondGridCard: React.FC<PondGridCardProps> = ({
  article,
  isHovered,
  onOpen,
  onHoverChange,
}) => {
  return (
    <article
      tabIndex={0}
      role="button"
      aria-label={`Lire : ${article.title} (${article.commune})`}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className="focus-ring group flex cursor-pointer flex-col rounded-[10px] outline-none"
    >
      {/* Pure real photo frame with Pond tactile ring */}
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-[9px] bg-[var(--ds-surface-secondary)] transition-all duration-150 ${
          isHovered
            ? 'ring-[2px] ring-[var(--ds-accent)] ring-offset-[2px] ring-offset-[var(--ds-background-primary)]'
            : 'ring-[1px] ring-[var(--ds-border-subtle)]'
        }`}
      >
        <img
          src={article.imageUrl}
          alt={article.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
            article.imagePosition ?? 'object-center'
          }`}
        />
      </div>

      {/* Minimal 2-line centered caption: Title + Commune only */}
      <div className="mt-2 px-1 text-center">
        <h3
          className={`truncate text-[12.5px] leading-[17px] font-medium transition-colors ${
            isHovered
              ? 'text-[var(--ds-accent-foreground)]'
              : 'text-[var(--ds-foreground-primary)]'
          }`}
          title={article.title}
        >
          {article.title}
        </h3>
        <p className="mt-[1px] truncate text-[11.5px] leading-[15px] text-[var(--ds-foreground-tertiary)]">
          {article.commune}
        </p>
      </div>
    </article>
  );
};
