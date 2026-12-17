import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Close,
  Icon,
  Location,
  Pause,
  Play,
  VolumeMute,
} from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Chip } from '@/components/lime/ui/chip';
import { Separator } from '@/components/lime/ui/separator';
import { Slider } from '@/components/lime/ui/slider';
import { formatDuration, type PodcastEpisode } from '@/data/podcasts';

export interface StickyAudioPlayerProps {
  episode: PodcastEpisode;
  isPlaying: boolean;
  elapsedSec: number;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onClose: () => void;
  onNavigate: (hash: string) => void;
}

export function StickyAudioPlayer({
  episode,
  isPlaying,
  elapsedSec,
  onTogglePlay,
  onSeek,
  onClose,
  onNavigate,
}: StickyAudioPlayerProps) {
  const [expanded, setExpanded] = useState(false);

  // Determine active chapter & synced transcript excerpt from simulated playback position
  let activeChapterIdx = 0;
  for (let i = episode.chapters.length - 1; i >= 0; i -= 1) {
    if (elapsedSec >= episode.chapters[i].startSec) {
      activeChapterIdx = i;
      break;
    }
  }
  const activeChapter = episode.chapters[activeChapterIdx] ?? episode.chapters[0];
  const syncedExcerpt =
    episode.transcriptExcerpts[
      Math.min(activeChapterIdx, episode.transcriptExcerpts.length - 1)
    ] ?? episode.article.excerpt;

  return (
    <aside
      aria-label="Lecteur aperçu du format audio"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line-strong bg-raised text-fg shadow-overlay"
    >
      {/* Expandable synced transcript & chapters drawer */}
      {expanded && (
        <div className="border-b border-line bg-surface">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warn">
                  <Icon icon={VolumeMute} size={12} />
                  Aperçu format audio · voix journaliste prévue en Phase 3
                </Badge>
                <span className="text-xs text-fg-2">
                  Chapitre actif : {activeChapter.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {episode.article.primaryCommuneCode && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Icon icon={Location} size={16} />}
                    onClick={() => {
                      setExpanded(false);
                      onNavigate(
                        `#/?commune=${encodeURIComponent(episode.article.primaryCommuneCode)}`
                      );
                    }}
                  >
                    {episode.article.primaryCommune}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setExpanded(false);
                    onNavigate(`#/articles/${encodeURIComponent(episode.article.slug)}`);
                  }}
                >
                  Lire l’article complet
                  <Icon icon={ArrowRight} size={16} />
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {episode.chapters.map((ch, idx) => (
                <Chip
                  key={ch.label}
                  pressed={idx === activeChapterIdx}
                  onPressedChange={() => onSeek(ch.startSec)}
                >
                  {formatDuration(ch.startSec)} · {ch.label}
                </Chip>
              ))}
            </div>

            <div className="rounded-panel border border-line bg-page p-4">
              <p className="text-sm leading-normal text-fg">{syncedExcerpt}</p>
            </div>

            <p className="text-sm text-fg-2">
              Piste muette de démonstration, pas de voix artificielle. Enregistrement par la
              rédaction à tester en Phase 3.
            </p>
          </div>
        </div>
      )}

      {/* Compact persistent bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
        <Button
          variant="solid"
          size="icon"
          aria-label={isPlaying ? 'Mettre en pause l’aperçu audio' : 'Lancer la simulation audio'}
          onClick={onTogglePlay}
        >
          <Icon icon={isPlaying ? Pause : Play} size={20} />
        </Button>

        <img
          src={episode.article.imageUrl}
          alt={episode.article.title}
          className="hidden size-10 shrink-0 rounded-md object-cover sm:block"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="truncate text-sm font-semibold text-fg">
                {episode.article.title}
              </span>
              <Badge variant="warn">
                <Icon icon={VolumeMute} size={12} />
                Aperçu muet · Phase 3
              </Badge>
            </div>
            <span className="shrink-0 text-xs text-fg-3 tabular-nums">
              {formatDuration(elapsedSec)} / {formatDuration(episode.durationSec)}
            </span>
          </div>

          <Slider
            min={0}
            max={episode.durationSec}
            step={1}
            value={[elapsedSec]}
            thumbLabels={['Position de lecture simulée']}
            onValueChange={(val) => {
              const next = Array.isArray(val) ? val[0] : val;
              if (typeof next === 'number') onSeek(next);
            }}
          />
        </div>

        <Separator orientation="vertical" className="hidden h-7 sm:block" />

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            aria-label={expanded ? 'Masquer la transcription' : 'Afficher les chapitres et la transcription'}
            onClick={() => setExpanded((v) => !v)}
          >
            <span className="hidden sm:inline">Transcription</span>
            <Icon icon={expanded ? ChevronDown : ChevronUp} size={16} />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Fermer le lecteur audio"
            onClick={onClose}
          >
            <Icon icon={Close} size={16} />
          </Button>
        </div>
      </div>
    </aside>
  );
}
