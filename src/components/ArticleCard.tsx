import React from 'react';
import { Bookmark, Headphones, Image as ImageIcon, Clock } from 'lucide-react';
import type { Article } from '../data/articles';
import { EditorialArtwork } from './EditorialArtwork';

interface ArticleCardProps {
  article: Article;
  isHovered: boolean;
  isSelected: boolean;
  isBookmarked: boolean;
  onHoverChange: (hovered: boolean) => void;
  onSelect: () => void;
  onToggleBookmark: (e: React.MouseEvent) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  isHovered,
  isSelected,
  isBookmarked,
  onHoverChange,
  onSelect,
  onToggleBookmark,
  cardRef,
}) => {
  return (
    <article
      ref={cardRef}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${article.title}, ${article.commune} (${article.delegationLabel})`}
      className={`focus-ring group cursor-pointer rounded-2xl p-2 -m-2 transition-all duration-200 ${
        isSelected
          ? 'bg-[#E8F3EB]/70 ring-2 ring-[#1F5A38]'
          : isHovered
            ? 'bg-[#F7FAF8]'
            : 'bg-transparent'
      }`}
    >
      {/* 4:3 Rounded-2xl Artwork Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DDE7DF] bg-[#F2F7F3] shadow-[0_1px_3px_rgba(20,38,28,0.04)] transition-shadow duration-200 group-hover:shadow-[0_8px_24px_rgba(20,38,28,0.09)]">
        <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <EditorialArtwork variant={article.illustration} />
        </div>

        {/* Top-left rubrique pill */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-[#14261C] shadow-xs backdrop-blur-xs">
            {article.isFlagship && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F5A38]" aria-hidden="true" />
            )}
            {article.rubrique}
          </span>
        </div>

        {/* Top-right reading/audio badge + bookmark */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#14261C]/82 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            {article.format === 'audio' ? (
              <Headphones className="h-3 w-3" />
            ) : article.format === 'en-images' ? (
              <ImageIcon className="h-3 w-3" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
            {article.pinLabel}
          </span>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={
              isBookmarked
                ? `Retirer « ${article.title} » de ma liste de lecture`
                : `Garder « ${article.title} » à lire plus tard`
            }
            aria-pressed={isBookmarked}
            className={`focus-ring flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-xs transition-all ${
              isBookmarked
                ? 'bg-[#1F5A38] text-white shadow-xs'
                : 'bg-white/90 text-[#14261C] hover:bg-white hover:text-[#1F5A38]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Airbnb 4-line card rhythm below image */}
      <div className="mt-3 space-y-1 px-0.5">
        {/* Line 1: Bold Commune · Délégation + N° 195 */}
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[13.5px] font-semibold text-[#14261C]">
            {article.commune}{' '}
            <span className="font-normal text-[#4B6355]">· {article.delegationLabel}</span>
          </p>
          <span className="shrink-0 text-[11.5px] font-medium text-[#4B6355]">
            {article.issueNumber}
          </span>
        </div>

        {/* Line 2: Editorial serif title */}
        <h3 className="font-editorial line-clamp-2 text-[18px] leading-[1.26] font-semibold text-[#14261C] transition-colors group-hover:text-[#1F5A38]">
          {article.title}
        </h3>

        {/* Line 3: Concrete everyday local question */}
        <p className="line-clamp-2 text-[13px] leading-[1.45] text-[#4B6355]">
          {article.localQuestion}
        </p>

        {/* Line 4: Meta */}
        <p className="pt-0.5 text-[12px] font-medium text-[#4B6355]">
          <span className="text-[#14261C]">{article.readingMinutes} min de lecture</span>
          {article.hasAudio && <span> · Audio disponible</span>}
        </p>
      </div>
    </article>
  );
};
