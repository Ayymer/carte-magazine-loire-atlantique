import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  Headphones,
  Link2,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { Article } from '../data/articles';

export type ReaderTab = 'pratique' | 'recit' | 'audio';

interface ParcoursState {
  active: boolean;
  index: number;
  total: number;
}

interface ArticleReaderModalProps {
  article: Article;
  initialTab?: ReaderTab;
  onClose: () => void;
  onNextArticle: () => void;
  onPrevArticle?: () => void;
  nextArticleTitle?: string;
  parcours?: ParcoursState | null;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  initialTab = 'pratique',
  onClose,
  onNextArticle,
  onPrevArticle,
  nextArticleTitle,
  parcours,
}) => {
  const [activeTab, setActiveTab] = useState<ReaderTab>(initialTab);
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

  const fullNarrationText = `${article.title}. ${article.commune}, ${article.delegationLabel}. ${article.audioTranscript} ${article.storyParagraphs.join(' ')}`;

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
    setActiveTab(initialTab);
    setCopied(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article.id, initialTab]);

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
    `${article.title} (${article.commune}) — Loire-Atlantique, le magazine du Département : ${shareUrl}`
  )}`;

  const isLastParcoursStep = Boolean(parcours?.active && parcours.index >= parcours.total - 1);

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
        {/* Optional Parcours 10 min Progress Header */}
        {parcours?.active && (
          <div className="flex items-center justify-between gap-3 border-b border-[var(--ds-border-subtle)] bg-[var(--ds-accent-tint)] px-5 py-2.5 text-[12.5px]">
            <div className="flex items-center gap-2 font-semibold text-[var(--ds-accent-foreground)]">
              <Compass className="h-4 w-4 shrink-0" />
              <span>Édition N° 195 · Parcours 10 min</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: parcours.total }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx <= parcours.index ? 'w-5 bg-[var(--ds-accent)]' : 'w-2.5 bg-[var(--ds-border-strong)]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-[var(--ds-foreground-primary)]">
                {parcours.index + 1} / {parcours.total}
              </span>
            </div>
          </div>
        )}

        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--ds-border-subtle)] px-5 py-3.5 sm:px-7">
          <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-[var(--ds-foreground-tertiary)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ds-accent-foreground)]" />
            <span className="truncate font-semibold text-[var(--ds-foreground-primary)]">{article.commune}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.delegationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-pond shrink-0 text-[11px]">{article.pageRef}</span>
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
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="rounded-full bg-[var(--ds-accent-tint)] px-2.5 py-0.5 font-semibold text-[var(--ds-accent-foreground)]">
                {article.rubrique}
              </span>
              <span className="text-[var(--ds-foreground-tertiary)]">
                {article.issueNumber} ({article.pageRef}) · {article.publishedDate}
              </span>
              <span aria-hidden="true" className="text-[var(--ds-border-strong)]">
                •
              </span>
              <span className="text-[var(--ds-foreground-tertiary)]">{article.authorCredit}</span>
            </div>

            <h2
              id="reader-article-title"
              className="font-editorial text-[26px] leading-[1.18] font-semibold tracking-[-0.015em] text-[var(--ds-foreground-primary)] sm:text-[32px]"
            >
              {article.title}
            </h2>

            <p className="text-[15px] leading-[1.55] font-medium text-[var(--ds-accent-foreground)]">
              {article.localQuestion}
            </p>

            {/* Real Editorial Photograph from MAG #195 */}
            <figure className="overflow-hidden rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-secondary)]">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className={`h-full w-full object-cover ${article.imagePosition ?? 'object-center'}`}
                />
              </div>
              <figcaption className="flex items-center justify-between px-3.5 py-2 text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                <span>{article.commune} · {article.delegationLabel}</span>
                <span>{article.photoCredit}</span>
              </figcaption>
            </figure>
          </div>

          {/* 3 Reading Modes Tab Switcher */}
          <div
            role="tablist"
            aria-label="Modes de lecture de l’article"
            className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pratique'}
              onClick={() => setActiveTab('pratique')}
              className={`focus-ring flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'pratique'
                  ? 'bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] shadow-xs'
                  : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-background-primary)] hover:text-[var(--ds-foreground-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Réponse pratique <span className="hidden opacity-80 sm:inline">(30 s)</span>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recit'}
              onClick={() => setActiveTab('recit')}
              className={`focus-ring flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'recit'
                  ? 'bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] shadow-xs'
                  : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-background-primary)] hover:text-[var(--ds-foreground-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Le récit <span className="hidden opacity-80 sm:inline">({article.readingMinutes} min)</span>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audio'}
              onClick={() => setActiveTab('audio')}
              className={`focus-ring flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'audio'
                  ? 'bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] shadow-xs'
                  : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-background-primary)] hover:text-[var(--ds-foreground-primary)]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Écouter <span className="hidden opacity-80 sm:inline">({article.audioDuration})</span>
              </span>
            </button>
          </div>

          {/* TAB 1: Réponse pratique */}
          {activeTab === 'pratique' && (
            <section role="tabpanel" aria-label="Réponse pratique" className="mt-6 space-y-5">
              <div className="rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-5">
                <h3 className="font-editorial text-[20px] font-semibold text-[var(--ds-foreground-primary)]">
                  {article.practicalSummary.headline}
                </h3>
                <ul className="mt-4 space-y-3">
                  {article.practicalSummary.points.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[14.5px] leading-[1.6] text-[var(--ds-foreground-primary)]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-accent-foreground)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-[var(--ds-foreground-tertiary)]">
                  Contacts et services utiles
                </h4>
                <div className="space-y-2.5">
                  {article.practicalSummary.contacts.map((contact, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-[14px] font-semibold text-[var(--ds-foreground-primary)]">
                          {contact.label}
                        </p>
                        <p className="text-[13px] text-[var(--ds-foreground-tertiary)]">
                          {contact.detail}
                        </p>
                      </div>
                      {contact.url && (
                        <a
                          href={contact.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--ds-accent-foreground)] hover:bg-[var(--ds-accent-tint)] sm:self-center"
                        >
                          Consulter
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab('recit')}
                  className="focus-ring inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ds-accent-foreground)] hover:underline"
                >
                  Lire le récit complet ({article.readingMinutes} min)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* TAB 2: Le récit */}
          {activeTab === 'recit' && (
            <section role="tabpanel" aria-label="Le récit complet" className="mt-6 space-y-4">
              <p className="text-[16px] leading-[1.65] font-medium text-[var(--ds-foreground-primary)]">
                {article.excerpt}
              </p>

              <div className="space-y-4 text-[15.5px] leading-[1.75] text-[var(--ds-foreground-secondary)]">
                {article.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {article.quote && (
                <blockquote className="my-5 rounded-2xl border-l-4 border-[var(--ds-accent)] bg-[var(--ds-surface-primary)] px-5 py-4">
                  <p className="font-editorial text-[19px] italic leading-[1.5] text-[var(--ds-foreground-primary)]">
                    {article.quote.text}
                  </p>
                  <footer className="mt-2 text-[13px] font-medium text-[var(--ds-foreground-tertiary)]">
                    — {article.quote.author}
                  </footer>
                </blockquote>
              )}

              <div className="rounded-xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-4 py-3 text-[12.5px] text-[var(--ds-foreground-tertiary)]">
                Publié dans <strong className="font-semibold text-[var(--ds-foreground-primary)]">Loire-Atlantique, le magazine du Département</strong> ({article.issueNumber}, {article.pageRef}, {article.publishedDate}) · {article.authorCredit}.
              </div>
            </section>
          )}

          {/* TAB 3: Écouter */}
          {activeTab === 'audio' && (
            <section role="tabpanel" aria-label="Version audio et transcription" className="mt-6 space-y-5">
              <div className="rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      disabled={!speechSupported}
                      aria-label={isPlaying && !isPaused ? 'Mettre en pause' : 'Lancer la lecture audio'}
                      className="focus-ring flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ds-accent)] text-[var(--ds-accent-contrast)] shadow-sm transition-colors hover:bg-[var(--ds-accent-hover)] disabled:opacity-40"
                    >
                      {isPlaying && !isPaused ? (
                        <Pause className="h-5 w-5" />
                      ) : (
                        <Play className="ml-0.5 h-5 w-5" />
                      )}
                    </button>
                    <div>
                      <p className="text-[14px] font-semibold text-[var(--ds-foreground-primary)]">
                        Lecture vocale en français · {article.audioDuration}
                      </p>
                      <p className="text-[12.5px] text-[var(--ds-foreground-tertiary)]">
                        {speechSupported
                          ? isPlaying
                            ? isPaused
                              ? 'En pause — cliquez sur Lecture pour reprendre'
                              : 'Lecture en cours via la synthèse vocale du navigateur'
                            : 'Écoutez cet article sans quitter la page'
                          : 'Synthèse vocale non prise en charge — transcription disponible ci-dessous'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleRate}
                      disabled={!speechSupported}
                      className="focus-ring rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ds-foreground-primary)] disabled:opacity-40"
                    >
                      {rate}×
                    </button>
                    {(isPlaying || progress > 0) && (
                      <button
                        type="button"
                        onClick={stopSpeech}
                        aria-label="Réinitialiser la lecture audio"
                        className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--ds-border-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--ds-accent)] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                    <span className="inline-flex items-center gap-1">
                      <Volume2 className="h-3.5 w-3.5 text-[var(--ds-accent-foreground)]" />
                      Audio accessible
                    </span>
                    <span>{progress}%</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] p-5">
                <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--ds-foreground-tertiary)]">
                  Résumé écouté & transcription accessible
                </h3>
                <p className="text-[14.5px] leading-[1.7] text-[var(--ds-foreground-secondary)]">
                  {article.audioTranscript}
                </p>
              </div>
            </section>
          )}

          {/* Share Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ds-border-subtle)] pt-5">
            <span className="text-[12.5px] font-medium text-[var(--ds-foreground-tertiary)]">
              Partager cet article ({article.commune})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-secondary)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--ds-accent-foreground)]" />
                    <span className="text-[var(--ds-accent-foreground)]">Lien copié</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[var(--ds-accent-foreground)]" />
                    <span>Copier le lien direct</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-accent-tint)] hover:text-[var(--ds-accent-foreground)]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[var(--ds-accent-foreground)]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-5 py-3.5 sm:px-7">
          {parcours?.active && onPrevArticle && parcours.index > 0 ? (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onPrevArticle();
              }}
              className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] px-3.5 py-2 text-[13px] font-semibold text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-secondary)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Précédent
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="focus-ring text-[13px] font-medium text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]"
            >
              Retour à la carte
            </button>
          )}

          {isLastParcoursStep ? (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-[var(--ds-accent)] px-4 py-2 text-[13px] font-semibold text-[var(--ds-accent-contrast)] hover:bg-[var(--ds-accent-hover)]"
            >
              <Check className="h-4 w-4" />
              Parcours 10 min terminé · Explorer la carte
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onNextArticle();
              }}
              className="focus-ring inline-flex max-w-[68%] items-center gap-2 rounded-full bg-[var(--ds-accent)] px-4 py-2 text-[13px] font-semibold text-[var(--ds-accent-contrast)] hover:bg-[var(--ds-accent-hover)]"
            >
              <span className="truncate">
                {parcours?.active
                  ? `Récit suivant (${parcours.index + 2}/${parcours.total})`
                  : nextArticleTitle
                    ? `Suivant : ${nextArticleTitle}`
                    : 'Article suivant'}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
