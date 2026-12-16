import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  Link2,
  Map as MapIcon,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { ARTICLES, CATEGORIES, type Article, type CategoryId } from '../data/articles';
import {
  DELEGATIONS,
  DEPT_44_OUTLINE_PATH,
  WATER_FEATURES,
  projectCoord,
  type DelegationId,
} from '../data/loireAtlantiqueGeo';
import { EditorialArtwork } from './EditorialArtwork';

export type InspectorTab = 'details' | 'recit' | 'audio';

interface PondInspectorProps {
  article: Article | null;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onOpenFullReader: (article: Article, tab?: 'pratique' | 'recit' | 'audio') => void;
  onSelectDelegation: (id: DelegationId) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectArticle: (id: string) => void;
  onOpenMapView: () => void;
}

export const PondInspector: React.FC<PondInspectorProps> = ({
  article,
  isBookmarked,
  onToggleBookmark,
  onOpenFullReader,
  onSelectDelegation,
  onSelectCategory,
  onSelectArticle,
  onOpenMapView,
}) => {
  const [tab, setTab] = useState<InspectorTab>('details');
  const [copied, setCopied] = useState(false);

  // Built-in Web Speech API audio inside Inspector
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState<1 | 1.2>(1);
  const timerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const stopSpeech = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
  };

  useEffect(() => {
    stopSpeech();
    setCopied(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article?.id]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    return ARTICLES.filter(
      (a) =>
        a.id !== article.id &&
        (a.delegationId === article.delegationId ||
          a.categories.some((c) => article.categories.includes(c)))
    ).slice(0, 3);
  }, [article]);

  if (!article) {
    return (
      <aside
        aria-label="Inspecteur d'article"
        className="flex h-full w-[326px] shrink-0 flex-col items-center justify-center border-l border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] p-6 text-center"
      >
        <p className="text-[13px] font-medium text-[var(--ds-foreground-secondary)]">
          Aucun récit sélectionné
        </p>
        <p className="mt-1 text-[12px] text-[var(--ds-foreground-tertiary)]">
          Cliquez sur un récit dans la grille ou sur la carte pour consulter ses détails.
        </p>
      </aside>
    );
  }

  const fullNarrationText = `${article.title}. ${article.commune}, ${article.delegationLabel}. ${article.audioTranscript} ${article.storyParagraphs.join(' ')}`;

  const startNarration = (playbackRate: 1 | 1.2 = rate) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(fullNarrationText);
    utterance.lang = 'fr-FR';
    utterance.rate = playbackRate;

    const voices = window.speechSynthesis.getVoices();
    const frenchVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (frenchVoice) utterance.voice = frenchVoice;

    const estimatedMs = Math.max(12000, (fullNarrationText.length / (14.5 * playbackRate)) * 1000);
    const startedAt = Date.now();

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };
    utterance.onboundary = (event) => {
      if (event.charIndex && fullNarrationText.length > 0) {
        setProgress(Math.min(99, Math.round((event.charIndex / fullNarrationText.length) * 100)));
      }
    };
    utterance.onend = () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
    };
    utterance.onerror = () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      if (!window.speechSynthesis.paused && window.speechSynthesis.speaking) {
        const elapsed = Date.now() - startedAt;
        setProgress((prev) => Math.max(prev, Math.min(98, Math.round((elapsed / estimatedMs) * 100))));
      }
    }, 350);
  };

  const handleTogglePlay = () => {
    if (!speechSupported) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPlaying && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      startNarration(rate);
    }
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#article=${article.slug}`
      : `#article=${article.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard restriction
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} (${article.commune}) — Loire-Atlantique, le magazine du Département : ${shareUrl}`
  )}`;

  const pinPt = projectCoord(article.coordinates.lon, article.coordinates.lat);
  const badgeText =
    article.pinTone === 'audio'
      ? 'AUDIO'
      : article.pinTone === 'images'
        ? 'IMAGES'
        : article.pinTone === 'pratique'
          ? 'PRATIQUE'
          : `${article.readingMinutes} MIN`;

  const formatCoord = (val: number, pos: string, neg: string) =>
    `${Math.abs(val).toFixed(2)}° ${val >= 0 ? pos : neg}`;

  return (
    <aside
      aria-label="Inspecteur d'article"
      className="flex h-full w-full shrink-0 flex-col border-l border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] lg:w-[328px]"
    >
      {/* Pond 44px Sticky Inspector Header: Tabs + Bookmark + Expand */}
      <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-[var(--ds-border-subtle)] px-3">
        <div role="tablist" aria-label="Onglets de l'inspecteur" className="flex items-center gap-0.5">
          {(
            [
              { id: 'details', label: 'Détails' },
              { id: 'recit', label: 'Récit' },
              { id: 'audio', label: 'Audio' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`focus-ring rounded-[7px] px-2.5 py-1 text-[12.5px] transition-colors ${
                  active
                    ? 'bg-[var(--ds-surface-secondary)] font-medium text-[var(--ds-foreground-primary)]'
                    : 'text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(article.id)}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'Retirer de À lire' : 'Ajouter à À lire'}
            title={isBookmarked ? 'Enregistré dans À lire' : 'Garder à lire'}
            className={`focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors ${
              isBookmarked
                ? 'text-[var(--ds-accent-foreground)] hover:bg-[var(--ds-accent-tint)]'
                : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
            }`}
          >
            <Bookmark className={`h-[14px] w-[14px] ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copier le lien direct"
            title={copied ? 'Lien copié !' : 'Copier le lien direct'}
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
          >
            {copied ? (
              <Check className="h-[14px] w-[14px] text-[var(--ds-accent-foreground)]" />
            ) : (
              <Link2 className="h-[14px] w-[14px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenFullReader(
                article,
                tab === 'audio' ? 'audio' : tab === 'recit' ? 'recit' : 'pratique'
              )
            }
            aria-label="Ouvrir en mode lecture plein écran"
            title="Mode lecture plein écran"
            className="focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--ds-foreground-tertiary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
          >
            <Maximize2 className="h-[14px] w-[14px]" />
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Content */}
      <div ref={scrollRef} className="pond-scroll flex-1 overflow-y-auto px-4 py-4">
        {/* Pond Hero Preview Card (shown in Détails tab) */}
        {tab === 'details' && (
          <div className="space-y-4">
            {/* Rounded Preview Artwork */}
            <div
              onClick={() => onOpenFullReader(article, 'pratique')}
              className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[10px] border border-[var(--ds-border-subtle)] bg-[#F2F7F3]"
            >
              <EditorialArtwork variant={article.illustration} />
              <span
                className="font-mono-pond absolute right-2 top-2 rounded-[5px] px-1.5 py-[2px] text-[9.5px] font-medium tracking-[0.04em] backdrop-blur-xs"
                style={{
                  backgroundColor: 'var(--ds-media-badge-bg)',
                  color: 'var(--ds-media-badge-fg)',
                }}
              >
                {badgeText}
              </span>
            </div>

            {/* Centered Title + Local Question (Pond Inspector signature) */}
            <div className="space-y-1 text-center">
              <h2 className="font-editorial text-[18px] leading-[1.24] font-semibold text-[var(--ds-foreground-primary)]">
                {article.title}
              </h2>
              <p className="text-[12px] leading-[1.45] text-[var(--ds-foreground-tertiary)]">
                {article.localQuestion}
              </p>
            </div>

            {/* Primary CTA: Read Full Article */}
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onOpenFullReader(article, 'pratique')}
                className="focus-ring flex-1 rounded-[8px] bg-[var(--ds-accent)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ds-accent-contrast)] transition-colors hover:bg-[var(--ds-accent-hover)]"
              >
                Lire l’article
              </button>
              <button
                type="button"
                onClick={() => setTab('audio')}
                className="focus-ring rounded-[8px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ds-foreground-primary)] transition-colors hover:bg-[var(--ds-surface-secondary)]"
              >
                Écouter
              </button>
            </div>

            {/* Pond "Note"-style Box: Réponse pratique (30 s) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                  Réponse pratique (30 s)
                </span>
              </div>
              <div className="rounded-[9px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-3">
                <p className="text-[12.5px] font-medium leading-[1.45] text-[var(--ds-foreground-primary)]">
                  {article.practicalSummary.headline}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {article.practicalSummary.points.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-[12px] leading-[1.5] text-[var(--ds-foreground-secondary)]"
                    >
                      <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[var(--ds-accent-foreground)]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                {article.practicalSummary.contacts.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-[var(--ds-border-subtle)] pt-2.5">
                    {article.practicalSummary.contacts.map((c, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="truncate font-medium text-[var(--ds-foreground-primary)]">
                          {c.label}
                        </span>
                        {c.url && (
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring inline-flex shrink-0 items-center gap-0.5 text-[var(--ds-accent-foreground)] hover:underline"
                          >
                            Lien
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Mini Loire-Atlantique Locator Map */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                  Localisation
                </span>
                <button
                  type="button"
                  onClick={onOpenMapView}
                  className="focus-ring inline-flex items-center gap-1 text-[11.5px] text-[var(--ds-accent-foreground)] hover:underline"
                >
                  <MapIcon className="h-3 w-3" />
                  Ouvrir Carte 44
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenMapView}
                aria-label={`Voir ${article.commune} sur la grande carte`}
                className="focus-ring group relative block aspect-[16/10] w-full overflow-hidden rounded-[9px] border border-[var(--ds-border-subtle)] bg-[#DCECE2] text-left"
              >
                <svg viewBox="80 50 780 710" className="h-full w-full" aria-hidden="true">
                  {DELEGATIONS.map((del) => (
                    <path
                      key={del.id}
                      d={del.path}
                      fill={del.id === article.delegationId ? '#D7E9DC' : '#F2F7F3'}
                      stroke="#7B9A85"
                      strokeWidth="2.5"
                    />
                  ))}
                  <path d={WATER_FEATURES.grandLieu} fill="#DCECE2" />
                  <path d={WATER_FEATURES.briere} fill="#DCECE2" />
                  <path
                    d={DEPT_44_OUTLINE_PATH}
                    fill="none"
                    stroke="#2C5E3B"
                    strokeWidth="4.2"
                    strokeLinejoin="round"
                  />
                  {/* Exact commune pin */}
                  <circle cx={pinPt.x} cy={pinPt.y} r="28" fill="#1F5A38" fillOpacity="0.22" />
                  <circle cx={pinPt.x} cy={pinPt.y} r="13" fill="#1F5A38" stroke="#FFFFFF" strokeWidth="4" />
                </svg>
                <span className="absolute bottom-2 left-2 rounded-[6px] bg-white/92 px-2 py-0.5 text-[11px] font-medium text-[#14261C] shadow-xs">
                  {article.commune}
                </span>
              </button>
            </div>

            {/* Pond "Folders" / Délégation chips */}
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                Délégation
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectDelegation(article.delegationId)}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-2 py-0.5 text-[12px] text-[var(--ds-foreground-primary)] transition-colors hover:bg-[var(--ds-surface-secondary)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--ds-accent)]" />
                  {article.delegationLabel}
                </button>
              </div>
            </div>

            {/* Pond "Tags" / Rubriques chips */}
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                Rubriques
              </div>
              <div className="flex flex-wrap gap-1.5">
                {article.categories.map((catId) => {
                  const cat = CATEGORIES.find((c) => c.id === catId);
                  if (!cat) return null;
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => onSelectCategory(catId)}
                      className="focus-ring rounded-[6px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-2 py-0.5 text-[11.5px] text-[var(--ds-foreground-secondary)] transition-colors hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pond "Source" Table */}
            <div className="border-t border-[var(--ds-border-subtle)] pt-3">
              <div className="mb-2 text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                Source
              </div>
              <dl className="space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Rédaction</dt>
                  <dd className="truncate font-medium text-[var(--ds-foreground-primary)]">
                    {article.authorCredit}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Édition</dt>
                  <dd className="text-[var(--ds-foreground-secondary)]">
                    {article.issueNumber} · {article.publishedDate}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Partage</dt>
                  <dd className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="text-[var(--ds-accent-foreground)] hover:underline"
                    >
                      {copied ? 'Lien copié' : 'Copier URL'}
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--ds-foreground-secondary)] hover:text-[var(--ds-accent-foreground)]"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Pond "Metadata" Table (with iconic Palette color dots!) */}
            <div className="border-t border-[var(--ds-border-subtle)] pt-3">
              <div className="mb-2 text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                Métadonnées
              </div>
              <dl className="space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Format</dt>
                  <dd className="font-mono-pond text-[11.5px] text-[var(--ds-foreground-primary)]">
                    {badgeText}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Lecture</dt>
                  <dd className="tabular-nums-pond text-[var(--ds-foreground-secondary)]">
                    {article.readingMinutes} min · Audio {article.audioDuration}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Coordonnées</dt>
                  <dd className="font-mono-pond text-[11px] text-[var(--ds-foreground-secondary)]">
                    {formatCoord(article.coordinates.lat, 'N', 'S')},{' '}
                    {formatCoord(article.coordinates.lon, 'E', 'O')}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Identifiant</dt>
                  <dd className="font-mono-pond truncate text-[11px] text-[var(--ds-foreground-tertiary)]">
                    {article.slug}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--ds-foreground-tertiary)]">Palette</dt>
                  <dd className="flex items-center gap-1.5" aria-label="Palette cartographique">
                    <span className="h-3.5 w-3.5 rounded-full border border-[var(--ds-border-strong)] bg-[#1F5A38]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-[var(--ds-border-strong)] bg-[#CDE2CC]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-[var(--ds-border-strong)] bg-[#DCECE2]" />
                  </dd>
                </div>
              </dl>
            </div>

            {/* Related Stories */}
            {relatedArticles.length > 0 && (
              <div className="border-t border-[var(--ds-border-subtle)] pt-3">
                <div className="mb-2 text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                  Récits associés
                </div>
                <div className="space-y-1.5">
                  {relatedArticles.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectArticle(rel.id)}
                      className="focus-ring flex w-full items-center gap-2.5 rounded-[8px] p-1.5 text-left transition-colors hover:bg-[var(--ds-surface-primary)]"
                    >
                      <div className="h-10 w-12 shrink-0 overflow-hidden rounded-[6px] border border-[var(--ds-border-subtle)] bg-[#F2F7F3]">
                        <EditorialArtwork variant={rel.illustration} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-[var(--ds-foreground-primary)]">
                          {rel.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ds-foreground-tertiary)]">
                          {rel.commune} · {rel.pinLabel}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* INLINE RÉCIT TAB */}
        {tab === 'recit' && (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-medium text-[var(--ds-accent-foreground)]">
                {article.rubrique} · {article.commune}
              </span>
              <h2 className="font-editorial mt-1 text-[20px] leading-[1.22] font-semibold text-[var(--ds-foreground-primary)]">
                {article.title}
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-[1.55] font-medium text-[var(--ds-foreground-secondary)]">
                {article.excerpt}
              </p>
            </div>

            <div className="space-y-3 text-[13px] leading-[1.7] text-[var(--ds-foreground-secondary)]">
              {article.storyParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {article.quote && (
              <blockquote className="rounded-[9px] border-l-[3px] border-[var(--ds-accent)] bg-[var(--ds-surface-primary)] px-3.5 py-3">
                <p className="font-editorial text-[15px] italic leading-[1.48] text-[var(--ds-foreground-primary)]">
                  {article.quote.text}
                </p>
                <footer className="mt-1.5 text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                  — {article.quote.author}
                </footer>
              </blockquote>
            )}

            <button
              type="button"
              onClick={() => onOpenFullReader(article, 'recit')}
              className="focus-ring w-full rounded-[8px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-2 text-[12px] font-medium text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-secondary)]"
            >
              Ouvrir en mode lecture plein écran
            </button>
          </div>
        )}

        {/* INLINE AUDIO TAB */}
        {tab === 'audio' && (
          <div className="space-y-4">
            <div className="rounded-[10px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-3.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={!speechSupported}
                  aria-label={isPlaying && !isPaused ? 'Mettre en pause' : 'Lancer la lecture audio'}
                  className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] transition-colors hover:bg-[var(--ds-accent-hover)] disabled:opacity-40"
                >
                  {isPlaying && !isPaused ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-[var(--ds-foreground-primary)]">
                    {article.title}
                  </p>
                  <p className="text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                    Français · {article.audioDuration}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ds-border-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--ds-accent)] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ds-foreground-tertiary)]">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="h-3 w-3 text-[var(--ds-accent-foreground)]" />
                    Synthèse vocale
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next: 1 | 1.2 = rate === 1 ? 1.2 : 1;
                        setRate(next);
                        if (isPlaying) startNarration(next);
                      }}
                      className="rounded bg-[var(--ds-surface-secondary)] px-1.5 py-0.5 font-mono-pond text-[10.5px] text-[var(--ds-foreground-primary)]"
                    >
                      {rate}×
                    </button>
                    {(isPlaying || progress > 0) && (
                      <button
                        type="button"
                        onClick={stopSpeech}
                        aria-label="Réinitialiser l'audio"
                        className="rounded p-0.5 hover:text-[var(--ds-foreground-primary)]"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11.5px] font-medium text-[var(--ds-foreground-tertiary)]">
                Transcription accessible
              </div>
              <p className="rounded-[9px] border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] p-3 text-[12.5px] leading-[1.65] text-[var(--ds-foreground-secondary)]">
                {article.audioTranscript}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
