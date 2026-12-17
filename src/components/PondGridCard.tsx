import React from 'react';
import { Clock, Globe, Layers, MapPin } from 'lucide-react';
import { getRubriqueStyle, type CorpusArticle } from '../data/corpus';

interface PondGridCardProps {
  article: CorpusArticle;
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
  const rubStyle = getRubriqueStyle(article.rubrique);
  const communeSummary =
    article.communes.length === 0
      ? article.delegationLabels[0] ?? 'Tout le 44'
      : article.communes.length === 1
      ? article.communes[0]
      : `${article.communes[0]} + ${article.communes.length - 1}`;

  return (
    <article
      tabIndex={0}
      role="button"
      aria-label={`Lire : ${article.title} (${article.issueLabel} · ${communeSummary})`}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`focus-ring group flex cursor-pointer flex-col overflow-hidden rounded-[11px] border bg-[var(--ds-background-primary)] transition-all duration-150 outline-none ${
        isHovered
          ? 'border-[var(--ds-accent)] ring-[2px] ring-[var(--ds-accent)]/25 shadow-[0_6px_18px_rgba(31,90,56,0.12)]'
          : 'border-[var(--ds-border-subtle)] hover:border-[var(--ds-border-strong)] shadow-[0_1px_2px_rgba(20,38,28,0.03)]'
      }`}
    >
      {article.isCuratedPhoto ? (
        /* Curated N°195 full-bleed real photo header */
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--ds-surface-secondary)]">
          <img
            src={article.imageUrl}
            alt={article.title}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
              article.imagePosition ?? 'object-center'
            }`}
          />
          <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1.5">
            <span className="rounded-full bg-[#14261C]/82 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
              {article.issueLabel}
            </span>
            {article.isMultiCommune && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#B45309]/92 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                <Layers className="h-2.5 w-2.5" />
                ×{article.communes.length} communes
              </span>
            )}
          </div>
        </div>
      ) : (
        /* Fast editorial archive header with official issue cover thumbnail + rubrique band */
        <div
          className="flex items-center gap-2.5 border-b border-[var(--ds-border-subtle)]/70 px-3 py-2.5"
          style={{ backgroundColor: `${rubStyle.bg}66` }}
        >
          <img
            src={article.imageUrl}
            alt={`Couverture ${article.issueLabel}`}
            loading="lazy"
            className="h-11 w-8 shrink-0 rounded-[4px] border border-black/10 object-cover shadow-2xs"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-pond text-[10.5px] font-semibold text-[var(--ds-foreground-primary)]">
                {article.issueLabel}
              </span>
              <span className="text-[10px] text-[var(--ds-foreground-tertiary)]">·</span>
              <span
                className="truncate rounded-full px-1.5 py-[1px] text-[10px] font-semibold"
                style={{ backgroundColor: rubStyle.bg, color: rubStyle.text }}
              >
                {article.rubrique}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[10.5px] text-[var(--ds-foreground-tertiary)]">
              {article.publishedDate}
            </p>
          </div>
          {article.isMultiCommune && (
            <span
              title={article.communes.join(', ')}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E] ring-1 ring-[#F59E0B]/30"
            >
              <Layers className="h-2.5 w-2.5" />×{article.communes.length}
            </span>
          )}
        </div>
      )}

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3
            className={`line-clamp-2 text-[13px] leading-[18px] font-semibold transition-colors ${
              isHovered
                ? 'text-[var(--ds-accent-foreground)]'
                : 'text-[var(--ds-foreground-primary)]'
            }`}
            title={article.title}
          >
            {article.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-[16px] text-[var(--ds-foreground-secondary)]">
            {article.excerpt}
          </p>
        </div>

        {/* Footer: Commune / Scope + reading time */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--ds-border-subtle)]/65 pt-2 text-[11px]">
          <span
            className={`inline-flex min-w-0 items-center gap-1 truncate font-medium ${
              article.isMultiCommune
                ? 'text-[#92400E]'
                : article.communes.length === 1
                ? 'text-[var(--ds-accent-foreground)]'
                : 'text-[var(--ds-foreground-tertiary)]'
            }`}
            title={
              article.communes.length > 0
                ? article.communes.join(' · ')
                : article.geoScopeLabel
            }
          >
            {article.communes.length > 0 ? (
              <MapPin className="h-3 w-3 shrink-0" />
            ) : (
              <Globe className="h-3 w-3 shrink-0" />
            )}
            <span className="truncate">{communeSummary}</span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] text-[var(--ds-foreground-tertiary)]">
            <Clock className="h-2.5 w-2.5" />
            {article.readingMinutes} min
          </span>
        </div>
      </div>
    </article>
  );
};
