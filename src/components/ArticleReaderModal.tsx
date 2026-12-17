import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Headphones,
  Layers,
  Link2,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { getRubriqueStyle, type CorpusArticle } from '../data/corpus';

export type ReaderTab = 'article' | 'audio';

interface ArticleReaderModalProps {
  article: CorpusArticle;
  onClose: () => void;
  onNextArticle: () => void;
  onSelectCommune: (code: string) => void;
  nextArticleTitle?: string;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  onClose,
  onNextArticle,
  onSelectCommune,
  nextArticleTitle,
}) => {
  const [activeTab, setActiveTab] = useState<ReaderTab>('article');
  const [copied, setCopied] = useState(false);

  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState<1 | 1.2>(1);
  const progressTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const fullNarrationText = `${article.title}. ${article.issueLabel}, ${article.publishedDate}. ${article.paragraphs.join(' ')}`;

  const stopSpeech = () => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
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
    setActiveTab('article');
    setCopied(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article.id]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      stopSpeech();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const startNarration = (playbackRate: 1 | 1.2 = rate) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(fullNarrationText);
    utterance.lang = 'fr-FR';
    utterance.rate = playbackRate;

    const voices = window.speechSynthesis.getVoices();
    const frenchVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (frenchVoice) utterance.voice = frenchVoice;

    const estimatedMs = Math.max(10000, (fullNarrationText.length / (14.5 * playbackRate)) * 1000);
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
      if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
    };
    utterance.onerror = () => {
      if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);

    if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
    progressTimerRef.current = window.setInterval(() => {
      if (!window.speechSynthesis.paused && window.speechSynthesis.speaking) {
        const elapsed = Date.now() - startedAt;
        setProgress((prev) =>
          Math.max(prev, Math.min(98, Math.round((elapsed / estimatedMs) * 100)))
        );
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

  const handleToggleRate = () => {
    const nextRate: 1 | 1.2 = rate === 1 ? 1.2 : 1;
    setRate(nextRate);
    if (isPlaying) startNarration(nextRate);
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#article=${article.slug}`
      : `#article=${article.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} (${article.issueLabel} · ${article.primaryCommune}) — Loire-Atlantique, le magazine : ${shareUrl}`
  )}`;

  const rubStyle = getRubriqueStyle(article.rubrique);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/48 backdrop-blur-[3px] sm:items-center sm:p-4 lg:p-6"
      role="presentation"
      onClick={() => {
        stopSpeech();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-article-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-popover flex max-h-[94vh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-3xl border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] shadow-[0_28px_80px_rgba(0,0,0,0.34)] sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--ds-border-subtle)] px-5 py-3 sm:px-7">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-[12px]">
            <span className="font-mono-pond font-semibold text-[var(--ds-foreground-primary)]">
              {article.issueLabel}
            </span>
            <span className="text-[var(--ds-foreground-tertiary)]">·</span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: rubStyle.bg, color: rubStyle.text }}
            >
              {article.rubrique}
            </span>
            <span className="hidden text-[var(--ds-foreground-tertiary)] sm:inline">
              {article.publishedDate}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            aria-label="Fermer l’article"
            className="focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] text-[var(--ds-foreground-primary)] transition-colors hover:bg-[var(--ds-surface-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Editorial Content */}
        <div ref={scrollRef} className="pond-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
          <div className="space-y-5">
            {/* Title & Meta */}
            <div>
              <h2
                id="reader-article-title"
                className="font-editorial text-[24px] leading-[1.2] font-semibold text-[var(--ds-foreground-primary)] sm:text-[28px]"
              >
                {article.title}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-[var(--ds-foreground-tertiary)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.readingMinutes} min de lecture
                </span>
                <span>·</span>
                <span>{article.geoScopeLabel}</span>
                {article.pageRef && (
                  <>
                    <span>·</span>
                    <span>{article.pageRef}</span>
                  </>
                )}
              </div>
            </div>

            {/* Communes & Multi-Commune Callout */}
            {article.communes.length > 0 ? (
              <div
                className={`rounded-2xl border p-3.5 ${
                  article.isMultiCommune
                    ? 'border-[#F59E0B]/35 bg-[#FFFBEB]'
                    : 'border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ds-foreground-primary)]">
                  {article.isMultiCommune ? (
                    <>
                      <Layers className="h-3.5 w-3.5 text-[#D97706]" />
                      <span className="text-[#92400E]">
                        Article multi-communes ({article.communes.length} communes citées) — cliquez une commune pour filtrer la carte
                      </span>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-3.5 w-3.5 text-[var(--ds-accent)]" />
                      <span>Commune concernée</span>
                    </>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {article.communes.map((name, idx) => {
                    const code = article.communeCodes[idx];
                    const isPrimary = idx === 0 && article.isMultiCommune;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          stopSpeech();
                          onSelectCommune(code);
                          onClose();
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                          isPrimary
                            ? 'bg-[#1F5A38] text-white hover:bg-[#17462B]'
                            : 'border border-[var(--ds-border-subtle)] bg-white text-[var(--ds-foreground-primary)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent-foreground)]'
                        }`}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>{name}</span>
                        {isPrimary && (
                          <span className="ml-0.5 rounded bg-white/20 px-1 text-[9.5px]">
                            ancre
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3.5 py-2.5 text-[12px] text-[var(--ds-foreground-secondary)]">
                <Globe className="h-4 w-4 shrink-0 text-[var(--ds-accent)]" />
                <span>
                  Article à portée départementale ({article.delegationLabels.join(', ') || 'Tout le 44'}) — indexé dans la base en ligne sans épingle communale artificielle.
                </span>
              </div>
            )}

            {/* Visual banner (real photo for curated N°195, compact cover bar for archive issues) */}
            {article.isCuratedPhoto && (
              <div className="overflow-hidden rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-secondary)]">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className={`max-h-[300px] w-full object-cover ${article.imagePosition ?? 'object-center'}`}
                />
              </div>
            )}

            {/* 2 Clean Tabs: Lire | Écouter */}
            <div className="flex items-center gap-2 border-b border-[var(--ds-border-subtle)] pb-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('article')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  activeTab === 'article'
                    ? 'bg-[var(--ds-accent)] text-white'
                    : 'bg-[var(--ds-surface-secondary)] text-[var(--ds-foreground-secondary)] hover:text-[var(--ds-foreground-primary)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Lire · {article.readingMinutes} min</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('audio')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  activeTab === 'audio'
                    ? 'bg-[var(--ds-accent)] text-white'
                    : 'bg-[var(--ds-surface-secondary)] text-[var(--ds-foreground-secondary)] hover:text-[var(--ds-foreground-primary)]'
                }`}
              >
                <Headphones className="h-3.5 w-3.5" />
                <span>Écouter (voix)</span>
              </button>
            </div>

            {activeTab === 'article' ? (
              <div className="space-y-3.5 text-[15px] leading-[1.7] text-[var(--ds-foreground-primary)]">
                {article.paragraphs.map((p, idx) => (
                  <p key={idx} className={idx === 0 ? 'font-medium text-[#14261C]' : ''}>
                    {p}
                  </p>
                ))}
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ds-accent)] text-white">
                      <Volume2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold">Lecture audio de l’article</p>
                      <p className="text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                        Synthèse vocale française (accessibilité DAISY)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleRate}
                    className="rounded-full border border-[var(--ds-border-subtle)] bg-white px-2.5 py-1 text-[11.5px] font-semibold hover:bg-[var(--ds-surface-secondary)]"
                  >
                    {rate}×
                  </button>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--ds-surface-secondary)]">
                  <div
                    className="h-full rounded-full bg-[var(--ds-accent)] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!speechSupported}
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--ds-accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--ds-accent-hover)] disabled:opacity-50"
                  >
                    {isPlaying && !isPaused ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>{isPaused ? 'Reprendre' : 'Écouter'}</span>
                      </>
                    )}
                  </button>
                  {isPlaying && (
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-white px-3 py-2 text-[12.5px] font-medium hover:bg-[var(--ds-surface-secondary)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Réinitialiser</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Official Source Links (PDF + Calaméo) */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--ds-border-subtle)] pt-4">
              {article.pdfUrl && (
                <a
                  href={article.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--ds-foreground-primary)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent-foreground)]"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--ds-accent)]" />
                  <span>PDF officiel ({article.issueLabel})</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              )}
              {article.calameoUrl && (
                <a
                  href={article.calameoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12px] font-medium text-[var(--ds-foreground-primary)] hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent-foreground)]"
                >
                  <span>Feuilleter sur Calaméo</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--ds-surface-secondary)]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#1F5A38]" /> : <Link2 className="h-3.5 w-3.5" />}
                <span>{copied ? 'Lien copié' : 'Copier le lien'}</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--ds-surface-secondary)]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Partager</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Next Article Navigation */}
        {nextArticleTitle && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-5 py-3 sm:px-7">
            <span className="truncate text-[12px] text-[var(--ds-foreground-tertiary)]">
              Suivant : <strong className="font-medium text-[var(--ds-foreground-primary)]">{nextArticleTitle}</strong>
            </span>
            <button
              type="button"
              onClick={onNextArticle}
              className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ds-accent)] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[var(--ds-accent-hover)]"
            >
              <span>Article suivant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
