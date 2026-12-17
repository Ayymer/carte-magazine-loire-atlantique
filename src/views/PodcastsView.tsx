import {
  ArrowRight,
  Headphones,
  Icon,
  Location,
  Pause,
  Play,
  VolumeMute,
} from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card, CardContent } from '@/components/lime/ui/card';
import { Chip } from '@/components/lime/ui/chip';
import { Separator } from '@/components/lime/ui/separator';
import { formatDuration, type PodcastEpisode } from '@/data/podcasts';
import { cn } from '@/lib/lime/utils';

export interface PodcastsViewProps {
  episodes: PodcastEpisode[];
  activeEpisodeId: string | null;
  isPlaying: boolean;
  hasActivePlayer: boolean;
  onSelectEpisode: (episode: PodcastEpisode) => void;
  onNavigate: (hash: string) => void;
}

export function PodcastsView({
  episodes,
  activeEpisodeId,
  isPlaying,
  hasActivePlayer,
  onSelectEpisode,
  onNavigate,
}: PodcastsViewProps) {
  return (
    <main
      className={cn(
        'mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pt-8 sm:px-6 sm:pt-12',
        hasActivePlayer ? 'pb-36' : 'pb-16'
      )}
    >
      {/* Editorial header with honest Phase 3 disclosure */}
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warn">
            <Icon icon={VolumeMute} size={12} />
            Aperçu format audio · voix journaliste prévue en Phase 3
          </Badge>
          <Badge variant="neutral">N° 195 · 6 reportages</Badge>
        </div>

        <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
          Écouter le Mag’
        </h1>

        <p className="max-w-2xl text-base leading-normal text-fg-2">
          Maquette du futur format audio horizon 2029, construite à partir de six vrais reportages
          du numéro 195. Le lecteur persiste en bas de l’écran pendant votre navigation et synchronise
          les chapitres avec le texte réel, sans aucune voix de synthèse.
        </p>
      </header>

      <Card variant="surface" className="p-5">
        <div className="flex items-start gap-3">
          <Icon icon={Headphones} size={20} className="mt-0.5 text-fg" />
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-fg">
              Choix éditorial : zéro voix artificielle
            </h2>
            <p className="text-sm text-fg-2">
              Chaque piste simule uniquement le minutage, le chapitrage et le suivi de transcription.
              Les enregistrements vocaux par la rédaction sont prévus en Phase 3.
            </p>
          </div>
        </div>
      </Card>

      <Separator />

      {/* Featured episodes list */}
      <section className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold tracking-tight text-fg">
          Sélection de reportages du numéro 195
        </h2>

        <div className="flex flex-col gap-5">
          {episodes.map((ep, index) => {
            const isCurrent = ep.id === activeEpisodeId;
            const isThisPlaying = isCurrent && isPlaying;
            // Single Lime primary CTA on the lead episode (or currently active episode if none else)
            const isPrimary = activeEpisodeId ? isCurrent : index === 0;

            return (
              <Card
                key={ep.id}
                variant={isCurrent ? 'raised' : 'outline'}
                className="overflow-hidden p-0"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="bg-surface md:col-span-4">
                    <img
                      src={ep.article.imageUrl}
                      alt={ep.article.title}
                      loading="lazy"
                      className="aspect-video h-full w-full object-cover"
                    />
                  </div>

                  <CardContent className="justify-between gap-4 p-5 md:col-span-8">
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={isCurrent ? 'accent' : 'neutral'}>
                          {ep.episodeNumber}
                        </Badge>
                        <Badge variant="outline">{ep.article.rubrique}</Badge>
                        <span className="text-xs text-fg-3 tabular-nums">
                          Durée cible : {formatDuration(ep.durationSec)} · {ep.chapters.length}{' '}
                          chapitres
                        </span>
                      </div>

                      <h3 className="text-lg leading-snug font-semibold text-fg">
                        {ep.article.title}
                      </h3>

                      <p className="text-sm leading-normal text-fg-2">{ep.subtitle}</p>

                      {ep.article.communeCodes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {ep.article.communeCodes.map((code, cIdx) => (
                            <Chip
                              key={code}
                              onPressedChange={() =>
                                onNavigate(`#/?commune=${encodeURIComponent(code)}`)
                              }
                            >
                              <Icon icon={Location} size={16} />
                              {ep.article.communes[cIdx] ?? code}
                            </Chip>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant={isPrimary ? 'primary' : 'solid'}
                          size="md"
                          icon={<Icon icon={isThisPlaying ? Pause : Play} size={16} />}
                          onClick={() => onSelectEpisode(ep)}
                        >
                          {isThisPlaying
                            ? 'Mettre en pause'
                            : isCurrent
                              ? 'Reprendre l’aperçu'
                              : 'Tester le lecteur'}
                        </Button>

                        <Button
                          variant="ghost"
                          size="md"
                          onClick={() =>
                            onNavigate(`#/articles/${encodeURIComponent(ep.article.slug)}`)
                          }
                        >
                          Lire le texte intégral
                          <Icon icon={ArrowRight} size={16} />
                        </Button>
                      </div>

                      <span className="text-xs text-fg-3">
                        Piste muette · voix prévue Phase 3
                      </span>
                    </div>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </main>
  );
}
