import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Book,
  Document,
  Headphones,
  Launch,
  Location,
  Play,
  Time,
} from '@/components/lime/icon';
import { Icon } from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card, CardContent } from '@/components/lime/ui/card';
import { Chip } from '@/components/lime/ui/chip';
import { CopyButton } from '@/components/lime/ui/copy-button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { Separator } from '@/components/lime/ui/separator';
import {
  getRelatedArticles,
  type CorpusArticle,
} from '@/data/corpus';
import type { PodcastEpisode } from '@/data/podcasts';
import { buildPermanentArticleUrl } from '@/lib/router';
import { cn } from '@/lib/lime/utils';

export interface ArticleDetailViewProps {
  slug: string;
  corpus: CorpusArticle[];
  podcastEpisodes: PodcastEpisode[];
  hasActivePlayer: boolean;
  onPlayEpisode: (episode: PodcastEpisode) => void;
  onNavigate: (hash: string) => void;
}

export function ArticleDetailView({
  slug,
  corpus,
  podcastEpisodes,
  hasActivePlayer,
  onPlayEpisode,
  onNavigate,
}: ArticleDetailViewProps) {
  const article = useMemo(
    () => corpus.find((a) => a.slug === slug) ?? null,
    [corpus, slug]
  );

  const related = useMemo(
    () => (article ? getRelatedArticles(article, corpus, 3) : []),
    [article, corpus]
  );

  const matchingEpisode = useMemo(
    () => (article ? podcastEpisodes.find((ep) => ep.articleSlug === article.slug) ?? null : null),
    [article, podcastEpisodes]
  );

  if (!article) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <Empty>
          <EmptyIcon>
            <Icon icon={Document} size={24} />
          </EmptyIcon>
          <EmptyTitle>Article introuvable</EmptyTitle>
          <EmptyDescription>
            Ce lien permanent ne correspond à aucun article des 20 numéros archivés.
          </EmptyDescription>
          <EmptyActions>
            <Button variant="primary" size="md" onClick={() => onNavigate('#/articles')}>
              Parcourir les 1 153 articles
            </Button>
            <Button variant="secondary" size="md" onClick={() => onNavigate('#/')}>
              Retour à la carte
            </Button>
          </EmptyActions>
        </Empty>
      </main>
    );
  }

  const permanentUrl = buildPermanentArticleUrl(article.slug);

  return (
    <main
      className={cn(
        'mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 sm:px-6 sm:pt-12',
        hasActivePlayer ? 'pb-36' : 'pb-16'
      )}
    >
      {/* Back navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon icon={ArrowLeft} size={16} />}
            onClick={() => onNavigate('#/articles')}
          >
            Articles
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Icon icon={Location} size={16} />}
            onClick={() =>
              onNavigate(
                article.primaryCommuneCode
                  ? `#/?commune=${encodeURIComponent(article.primaryCommuneCode)}`
                  : `#/?issue=${article.issueNumber}`
              )
            }
          >
            Voir sur la carte
          </Button>
        </div>

        <CopyButton value={permanentUrl} variant="secondary" size="sm">
          Copier le lien permanent
        </CopyButton>
      </div>

      {/* Article header */}
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{article.rubrique}</Badge>
          <Badge variant="neutral">
            {article.issueLabel}
            {article.pageRef ? ` · ${article.pageRef}` : ''}
          </Badge>
          <Badge variant="outline">{article.publishedDate}</Badge>
          <span className="inline-flex items-center gap-1 text-sm text-fg-3 tabular-nums">
            <Icon icon={Time} size={16} />
            {article.readingMinutes} min de lecture
          </span>
        </div>

        <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
          {article.title}
        </h1>

        {/* Linked communes bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {article.communeCodes.length > 0 ? (
            article.communeCodes.map((code, idx) => (
              <Chip
                key={code}
                onPressedChange={() =>
                  onNavigate(`#/?commune=${encodeURIComponent(code)}`)
                }
              >
                <Icon icon={Location} size={16} />
                {article.communes[idx] ?? code}
              </Chip>
            ))
          ) : (
            <Badge variant="neutral">
              {article.geoScope === 'delegation'
                ? `Territoire : ${article.primaryCommune}`
                : 'Portée départementale · Tout le 44'}
            </Badge>
          )}
        </div>
      </header>

      {/* Hero photo (#195 curated) or clean typographic issue cover banner */}
      {article.isCuratedPhoto ? (
        <figure className="overflow-hidden rounded-panel bg-surface">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="aspect-video w-full object-cover"
          />
        </figure>
      ) : (
        <Card variant="surface" className="flex-row items-center gap-4 p-4">
          <img
            src={`./covers/mag-${article.issueNumber}.jpg`}
            alt={`Couverture du magazine Loire-Atlantique ${article.issueLabel}`}
            className="h-24 w-18 shrink-0 rounded-md object-cover"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-sm font-semibold text-fg">
              Extrait du magazine Loire-Atlantique {article.issueLabel}
            </span>
            <p className="text-sm text-fg-2">
              Parution : {article.publishedDate} · {article.geoScopeLabel}
            </p>
            <div>
              <Button
                variant="link"
                size="sm"
                onClick={() => onNavigate(`#/magazine/${article.issueNumber}`)}
              >
                Consulter le sommaire du {article.issueLabel}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Optional honest Phase 3 audio preview row */}
      {matchingEpisode && (
        <Card variant="outline" className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warn">
                  <Icon icon={Headphones} size={12} />
                  Aperçu format audio · voix journaliste prévue en Phase 3
                </Badge>
              </div>
              <p className="text-sm text-fg-2">
                Piste muette de démonstration avec chapitres et extraits synchronisés, sans voix de
                synthèse.
              </p>
            </div>
            <Button
              variant="secondary"
              size="md"
              icon={<Icon icon={Play} size={16} />}
              onClick={() => onPlayEpisode(matchingEpisode)}
            >
              Ouvrir le lecteur
            </Button>
          </div>
        </Card>
      )}

      {/* Full original text (unedited paragraphs) */}
      <article className="flex flex-col gap-5 text-base leading-normal text-fg">
        {article.paragraphs.map((paragraph, index) => (
          <p key={index} className="text-base leading-normal text-fg">
            {paragraph}
          </p>
        ))}
      </article>

      <Separator />

      {/* Source transparency & single primary CTA */}
      <Card variant="surface" className="p-5">
        <CardContent className="gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-fg">Source et lien permanent</h2>
            <p className="text-sm text-fg-2">
              Texte issu du magazine départemental {article.issueLabel} ({article.publishedDate}).
              Aucun compte requis, lien partageable durablement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {article.pdfUrl && (
              <Button
                variant="primary"
                size="md"
                icon={<Icon icon={Launch} size={16} />}
                onClick={() => window.open(article.pdfUrl, '_blank', 'noopener,noreferrer')}
              >
                Ouvrir le PDF source
              </Button>
            )}
            {article.calameoUrl && (
              <Button
                variant="secondary"
                size="md"
                icon={<Icon icon={Book} size={16} />}
                onClick={() => window.open(article.calameoUrl, '_blank', 'noopener,noreferrer')}
              >
                Lire sur Calaméo
              </Button>
            )}
            <CopyButton value={permanentUrl} variant="outline" size="md">
              Copier le lien
            </CopyButton>
          </div>
        </CardContent>
      </Card>

      {/* Editorial bounce: 3 related articles across 20 issues */}
      {related.length > 0 && (
        <section className="flex flex-col gap-4 pt-2">
          <h2 className="text-xl font-semibold tracking-tight text-fg">
            Poursuivre la lecture
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Card
                key={item.id}
                variant="outline"
                interactive
                href={`#/articles/${encodeURIComponent(item.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`#/articles/${encodeURIComponent(item.slug)}`);
                }}
                className="justify-between p-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="neutral">{item.rubrique}</Badge>
                    <Badge variant="outline">{item.issueLabel}</Badge>
                  </div>
                  <h3 className="text-base leading-snug font-semibold text-fg">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-sm text-fg-2">{item.excerpt}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-fg">
                  <span>{item.primaryCommune}</span>
                  <Icon icon={ArrowRight} size={16} />
                </span>
              </Card>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
