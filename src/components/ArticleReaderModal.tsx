import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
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
import { EditorialArtwork } from './EditorialArtwork';

export type ReaderTab = 'pratique' | 'recit' | 'audio';

interface ParcoursState {
  active: boolean;
  index: number; // 0, 1, 2
  total: number;
}

interface ArticleReaderModalProps {
  article: Article;
  initialTab?: ReaderTab;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onClose: () => void;
  onNextArticle: () => void;
  onPrevArticle?: () => void;
  nextArticleTitle?: string;
  parcours?: ParcoursState | null;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  initialTab = 'pratique',
  isBookmarked,
  onToggleBookmark,
  onClose,
  onNextArticle,
  onPrevArticle,
  nextArticleTitle,
  parcours,
}) => {
  const [activeTab, setActiveTab] = useState<ReaderTab>(initialTab);
  const [copied, setCopied] = useState(false);

  // Built-in Web Speech API French audio player state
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

  // Reset tab, scroll position and stop audio whenever article changes
  useEffect(() => {
    stopSpeech();
    setActiveTab(initialTab);
    setCopied(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article.id, initialTab]);

  // Cleanup speech & body scroll lock + Escape key handling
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
    if (frenchVoice) {
      utterance.voice = frenchVoice;
    }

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
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
    };

    utterance.onerror = () => {
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);

    // Smooth fallback timer in case onboundary isn't emitted by the browser voice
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
    if (isPlaying) {
      startNarration(nextRate);
    }
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#article=${article.slug}`
      : `#article=${article.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for older or restricted contexts
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} (${article.commune}) — Loire-Atlantique, le magazine du Département : ${shareUrl}`
  )}`;

  const isLastParcoursStep = Boolean(parcours?.active && parcours.index >= parcours.total - 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#14261C]/48 backdrop-blur-[3px] sm:items-center sm:p-4 lg:p-6"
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
        className="animate-popover flex max-h-[94vh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-3xl border border-[#DDE7DF] bg-white shadow-[0_28px_80px_rgba(20,38,28,0.28)] sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* Optional Parcours 10 min Progress Header */}
        {parcours?.active && (
          <div className="flex items-center justify-between gap-3 border-b border-[#DDE7DF] bg-[#E8F3EB] px-5 py-2.5 text-[12.5px]">
            <div className="flex items-center gap-2 font-semibold text-[#1F5A38]">
              <Compass className="h-4 w-4 shrink-0" />
              <span>Édition N° 195 · Parcours 10 min</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: parcours.total }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx <= parcours.index ? 'w-5 bg-[#1F5A38]' : 'w-2.5 bg-[#7B9A85]/45'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-[#14261C]">
                {parcours.index + 1} / {parcours.total}
              </span>
            </div>
          </div>
        )}

        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-3 border-b border-[#DDE7DF] px-5 py-3.5 sm:px-7">
          <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-[#4B6355]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1F5A38]" />
            <span className="truncate font-semibold text-[#14261C]">{article.commune}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.delegationLabel}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Retirer des favoris locaux' : 'Garder à lire plus tard'}
              className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                isBookmarked
                  ? 'border-[#1F5A38] bg-[#E8F3EB] text-[#1F5A38]'
                  : 'border-[#DDE7DF] bg-white text-[#14261C] hover:bg-[#F7FAF8]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Enregistré' : 'À lire'}</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="Fermer l’article"
              className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-[#DDE7DF] bg-white text-[#14261C] transition-colors hover:bg-[#F7FAF8] hover:text-[#1F5A38]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
          {/* Editorial Hero Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="rounded-full bg-[#E8F3EB] px-2.5 py-0.5 font-semibold text-[#1F5A38]">
                {article.rubrique}
              </span>
              <span className="text-[#4B6355]">
                {article.issueNumber} · {article.publishedDate}
              </span>
              <span aria-hidden="true" className="text-[#7B9A85]">
                •
              </span>
              <span className="text-[#4B6355]">{article.authorCredit}</span>
            </div>

            <h2
              id="reader-article-title"
              className="font-editorial text-[26px] leading-[1.18] font-semibold tracking-[-0.015em] text-[#14261C] sm:text-[32px]"
            >
              {article.title}
            </h2>

            <p className="text-[15px] leading-[1.55] font-medium text-[#1F5A38]">
              {article.localQuestion}
            </p>

            {/* Compact Editorial Cover Visual */}
            <div className="aspect-[16/7] w-full overflow-hidden rounded-2xl border border-[#DDE7DF] bg-[#F2F7F3]">
              <EditorialArtwork variant={article.illustration} />
            </div>
          </div>

          {/* 3 Reading Modes Tab Switcher */}
          <div
            role="tablist"
            aria-label="Modes de lecture de l’article"
            className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#DDE7DF] bg-[#F7FAF8] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pratique'}
              onClick={() => setActiveTab('pratique')}
              className={`focus-ring flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-[12.5px] font-semibold transition-all sm:text-[13px] ${
                activeTab === 'pratique'
                  ? 'bg-[#1F5A38] text-white shadow-xs'
                  : 'text-[#4B6355] hover:bg-white hover:text-[#14261C]'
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
                  ? 'bg-[#1F5A38] text-white shadow-xs'
                  : 'text-[#4B6355] hover:bg-white hover:text-[#14261C]'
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
                  ? 'bg-[#1F5A38] text-white shadow-xs'
                  : 'text-[#4B6355] hover:bg-white hover:text-[#14261C]'
              }`}
            >
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Écouter <span className="hidden opacity-80 sm:inline">({article.audioDuration})</span>
              </span>
            </button>
          </div>

          {/* TAB 1: Réponse pratique (30 s) */}
          {activeTab === 'pratique' && (
            <section role="tabpanel" aria-label="Réponse pratique" className="mt-6 space-y-5">
              <div className="rounded-2xl border border-[#DDE7DF] bg-[#F7FAF8] p-5">
                <h3 className="font-editorial text-[20px] font-semibold text-[#14261C]">
                  {article.practicalSummary.headline}
                </h3>
                <ul className="mt-4 space-y-3">
                  {article.practicalSummary.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-[14.5px] leading-[1.6] text-[#14261C]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F5A38]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-[#4B6355]">
                  Contacts et services utiles sur votre territoire
                </h4>
                <div className="space-y-2.5">
                  {article.practicalSummary.contacts.map((contact, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-[#DDE7DF] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-[14px] font-semibold text-[#14261C]">{contact.label}</p>
                        <p className="text-[13px] text-[#4B6355]">{contact.detail}</p>
                      </div>
                      {contact.url && (
                        <a
                          href={contact.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#DDE7DF] bg-[#F7FAF8] px-3 py-1.5 text-[12.5px] font-semibold text-[#1F5A38] transition-colors hover:border-[#1F5A38]/40 hover:bg-[#E8F3EB] sm:self-center"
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
                  className="focus-ring inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F5A38] hover:underline"
                >
                  Lire le récit complet ({article.readingMinutes} min)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* TAB 2: Le récit (3 min) */}
          {activeTab === 'recit' && (
            <section role="tabpanel" aria-label="Le récit complet" className="mt-6 space-y-4">
              <p className="text-[16px] leading-[1.65] font-medium text-[#14261C]">
                {article.excerpt}
              </p>

              <div className="space-y-4 text-[15.5px] leading-[1.75] text-[#14261C]/92">
                {article.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {article.quote && (
                <blockquote className="my-5 rounded-2xl border-l-4 border-[#1F5A38] bg-[#F7FAF8] px-5 py-4">
                  <p className="font-editorial text-[19px] italic leading-[1.5] text-[#14261C]">
                    {article.quote.text}
                  </p>
                  <footer className="mt-2 text-[13px] font-medium text-[#4B6355]">
                    — {article.quote.author}
                  </footer>
                </blockquote>
              )}

              <div className="rounded-xl border border-[#DDE7DF] bg-[#F7FAF8] px-4 py-3 text-[12.5px] text-[#4B6355]">
                Publié dans <strong className="font-semibold text-[#14261C]">Loire-Atlantique, le magazine du Département</strong> ({article.issueNumber}, {article.publishedDate}) · {article.authorCredit}.
                {article.sourceType === 'demo-territorial' && (
                  <span> · Fiche territoriale illustrative prête pour l’inventaire des numéros du Mag.</span>
                )}
              </div>
            </section>
          )}

          {/* TAB 3: Écouter (Audio Web Speech API + Transcription) */}
          {activeTab === 'audio' && (
            <section role="tabpanel" aria-label="Version audio et transcription" className="mt-6 space-y-5">
              <div className="rounded-2xl border border-[#DDE7DF] bg-[#F2F7F3] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      disabled={!speechSupported}
                      aria-label={isPlaying && !isPaused ? 'Mettre en pause la lecture audio' : 'Lancer la lecture audio'}
                      className="focus-ring flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1F5A38] text-white shadow-sm transition-colors hover:bg-[#164229] disabled:opacity-40"
                    >
                      {isPlaying && !isPaused ? (
                        <Pause className="h-5 w-5" />
                      ) : (
                        <Play className="ml-0.5 h-5 w-5" />
                      )}
                    </button>
                    <div>
                      <p className="text-[14px] font-semibold text-[#14261C]">
                        Lecture vocale en français · {article.audioDuration}
                      </p>
                      <p className="text-[12.5px] text-[#4B6355]">
                        {speechSupported
                          ? isPlaying
                            ? isPaused
                              ? 'En pause — cliquez sur Lecture pour reprendre'
                              : 'Lecture en cours via la synthèse vocale du navigateur'
                            : 'Écoutez cet article sans quitter la page'
                          : 'Synthèse vocale non prise en charge sur ce navigateur — transcription disponible ci-dessous'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleRate}
                      disabled={!speechSupported}
                      className="focus-ring rounded-full border border-[#DDE7DF] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#14261C] hover:border-[#1F5A38]/40 disabled:opacity-40"
                    >
                      {rate}×
                    </button>
                    {(isPlaying || progress > 0) && (
                      <button
                        type="button"
                        onClick={stopSpeech}
                        aria-label="Réinitialiser la lecture audio"
                        className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-[#DDE7DF] bg-white text-[#4B6355] hover:text-[#1F5A38]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#DDE7DF]">
                    <div
                      className="h-full rounded-full bg-[#1F5A38] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#4B6355]">
                    <span className="inline-flex items-center gap-1">
                      <Volume2 className="h-3.5 w-3.5 text-[#1F5A38]" />
                      Audio accessible
                    </span>
                    <span>{progress}%</span>
                  </div>
                </div>
              </div>

              {/* Readable Transcript Fallback */}
              <div className="rounded-2xl border border-[#DDE7DF] bg-white p-5">
                <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[#4B6355]">
                  Résumé écouté & transcription accessible
                </h3>
                <p className="text-[14.5px] leading-[1.7] text-[#14261C]">
                  {article.audioTranscript}
                </p>
              </div>
            </section>
          )}

          {/* Share Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#DDE7DF] pt-5">
            <span className="text-[12.5px] font-medium text-[#4B6355]">
              Partager cet article ({article.commune})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#14261C] transition-colors hover:border-[#1F5A38]/40 hover:bg-[#F7FAF8]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1F5A38]" />
                    <span className="text-[#1F5A38]">Lien copié</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[#1F5A38]" />
                    <span>Copier le lien direct</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#14261C] transition-colors hover:border-[#1F5A38]/40 hover:bg-[#E8F3EB] hover:text-[#1F5A38]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#1F5A38]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-[#DDE7DF] bg-[#F7FAF8] px-5 py-3.5 sm:px-7">
          {parcours?.active && onPrevArticle && parcours.index > 0 ? (
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onPrevArticle();
              }}
              className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[#DDE7DF] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#14261C] transition-colors hover:bg-[#E8F3EB] hover:text-[#1F5A38]"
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
              className="focus-ring text-[13px] font-medium text-[#4B6355] hover:text-[#14261C]"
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
              className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#1F5A38] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#164229]"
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
              className="focus-ring inline-flex max-w-[68%] items-center gap-2 rounded-full bg-[#1F5A38] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#164229]"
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
