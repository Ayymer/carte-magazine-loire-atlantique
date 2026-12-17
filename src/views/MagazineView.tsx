import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Book,
  Launch,
  Location,
  MapIcon,
} from '@/components/lime/icon';
import { Icon } from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card } from '@/components/lime/ui/card';
import { Chip } from '@/components/lime/ui/chip';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { List, ListItem } from '@/components/lime/ui/list';
import { Separator } from '@/components/lime/ui/separator';
import {
  formatNumberFr,
  type CorpusArticle,
  type IssueSummary,
} from '@/data/corpus';
import { cn } from '@/lib/lime/utils';

export interface MagazineViewProps {
  issues: IssueSummary[];
  corpus: CorpusArticle[];
  selectedIssueNumber: number | null;
  hasActivePlayer: boolean;
  onNavigate: (hash: string) => void;
}

export function MagazineView({
  issues,
  corpus,
  selectedIssueNumber,
  hasActivePlayer,
  onNavigate,
}: MagazineViewProps) {
  const activeIssue = useMemo(
    () =>
      selectedIssueNumber !== null
        ? issues.find((i) => i.issueNumber === selectedIssueNumber) ?? null
        : null,
    [issues, selectedIssueNumber]
  );

  const issueArticles = useMemo(() => {
    if (selectedIssueNumber === null) return [];
    return corpus.filter((a) => a.issueNumber === selectedIssueNumber);
  }, [corpus, selectedIssueNumber]);

  const groupedByRubrique = useMemo(() => {
    const groups = new Map<string, CorpusArticle[]>();
    for (const a of issueArticles) {
      const list = groups.get(a.rubrique) ?? [];
      list.push(a);
      groups.set(a.rubrique, list);
    }
    return [...groups.entries()];
  }, [issueArticles]);

  // Dedicated Issue Table of Contents View (#/magazine/:issue)
  if (selectedIssueNumber !== null) {
    if (!activeIssue) {
      return (
        <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
          <Empty>
            <EmptyIcon>
              <Icon icon={Book} size={24} />
            </EmptyIcon>
            <EmptyTitle>Numéro introuvable</EmptyTitle>
            <EmptyDescription>
              Les archives couvrent les 20 numéros du N° 176 au N° 195.
            </EmptyDescription>
            <EmptyActions>
              <Button variant="primary" size="md" onClick={() => onNavigate('#/magazine')}>
                Voir les 20 numéros
              </Button>
            </EmptyActions>
          </Empty>
        </main>
      );
    }

    return (
      <main
        className={cn(
          'mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pt-8 sm:px-6 sm:pt-12',
          hasActivePlayer ? 'pb-36' : 'pb-16'
        )}
      >
        <div>
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon icon={ArrowLeft} size={16} />}
            onClick={() => onNavigate('#/magazine')}
          >
            Tous les numéros
          </Button>
        </div>

        {/* Issue header with real cover & single Lime primary CTA */}
        <section className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="overflow-hidden rounded-panel border border-line bg-surface md:col-span-4">
            <img
              src={activeIssue.coverUrl}
              alt={`Couverture du magazine Loire-Atlantique ${activeIssue.issueLabel}`}
              className="w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-5 md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{activeIssue.issueLabel}</Badge>
              <Badge variant="neutral">{activeIssue.publishedDate}</Badge>
            </div>

            <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
              Magazine Loire-Atlantique {activeIssue.issueLabel}
            </h1>

            <p className="text-base text-fg-2 tabular-nums">
              {activeIssue.totalArticles} articles indexés, dont {activeIssue.localizedArticles}{' '}
              localisés ({activeIssue.localizedPct} %), {activeIssue.multiCommuneArticles}{' '}
              multi-communes et {activeIssue.departementalArticles} sujets Tout le 44, couvrant{' '}
              {activeIssue.communesCovered} communes.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                variant="primary"
                size="lg"
                icon={<Icon icon={MapIcon} size={16} />}
                onClick={() => onNavigate(`#/?issue=${activeIssue.issueNumber}`)}
              >
                Voir ce numéro sur la carte
              </Button>

              {activeIssue.pdfUrl && (
                <Button
                  variant="secondary"
                  size="lg"
                  icon={<Icon icon={Launch} size={16} />}
                  onClick={() =>
                    window.open(activeIssue.pdfUrl, '_blank', 'noopener,noreferrer')
                  }
                >
                  Ouvrir le PDF
                </Button>
              )}

              {activeIssue.calameoUrl && (
                <Button
                  variant="outline"
                  size="lg"
                  icon={<Icon icon={Book} size={16} />}
                  onClick={() =>
                    window.open(activeIssue.calameoUrl, '_blank', 'noopener,noreferrer')
                  }
                >
                  Lire sur Calaméo
                </Button>
              )}
            </div>
          </div>
        </section>

        <Separator />

        {/* Complete clickable table of contents grouped by rubrique */}
        <section className="flex flex-col gap-8">
          <h2 className="text-xl font-semibold tracking-tight text-fg">
            Sommaire complet ({formatNumberFr(issueArticles.length)} articles)
          </h2>

          {groupedByRubrique.map(([rubriqueName, items]) => (
            <div key={rubriqueName} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-fg">{rubriqueName}</h3>
                <Badge variant="neutral">{items.length}</Badge>
              </div>

              <List variant="grouped">
                {items.map((article) => (
                  <ListItem
                    key={article.id}
                    title={article.title}
                    description={
                      article.communes.length > 0
                        ? article.communes.join(', ')
                        : article.geoScopeLabel
                    }
                    trailing={
                      article.communeCodes.length > 0 ? (
                        <Badge variant={article.isMultiCommune ? 'accent' : 'outline'}>
                          {article.isMultiCommune
                            ? `${article.communes.length} communes`
                            : article.primaryCommune}
                        </Badge>
                      ) : (
                        <Badge variant="outline">Tout le 44</Badge>
                      )
                    }
                    chevron
                    onClick={() =>
                      onNavigate(`#/articles/${encodeURIComponent(article.slug)}`)
                    }
                  />
                ))}
              </List>
            </div>
          ))}
        </section>
      </main>
    );
  }

  // Shelf view: all 20 real covers (#195 down to #176)
  const latestIssue = issues[0];

  return (
    <main
      className={cn(
        'mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pt-8 sm:px-6 sm:pt-12',
        hasActivePlayer ? 'pb-36' : 'pb-16'
      )}
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
            Le Mag’ · Les 20 derniers numéros
          </h1>
          <p className="max-w-2xl text-base text-fg-2">
            Du N° 176 (novembre 2022) au N° 195 (novembre 2026) : 960 pages, 1 153 articles indexés
            avec liens directs vers chaque PDF officiel et Calaméo.
          </p>
        </div>

        {latestIssue && (
          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate(`#/magazine/${latestIssue.issueNumber}`)}
          >
            Ouvrir le dernier N° {latestIssue.issueNumber}
            <Icon icon={ArrowRight} size={16} />
          </Button>
        )}
      </header>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {issues.map((issue) => (
          <Card
            key={issue.issueNumber}
            variant="surface"
            className="gap-3 p-3"
          >
            <a
              href={`#/magazine/${issue.issueNumber}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`#/magazine/${issue.issueNumber}`);
              }}
              className="block overflow-hidden rounded-md border border-line bg-page"
            >
              <img
                src={issue.coverUrl}
                alt={`Couverture du magazine Loire-Atlantique ${issue.issueLabel}`}
                loading="lazy"
                className="w-full object-cover"
              />
            </a>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`#/magazine/${issue.issueNumber}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#/magazine/${issue.issueNumber}`);
                  }}
                  className="text-base font-semibold text-fg hover:underline"
                >
                  {issue.issueLabel}
                </a>
                <Badge variant="outline">{issue.localizedPct} % carte</Badge>
              </div>

              <span className="text-xs text-fg-2">{issue.publishedDate}</span>

              <span className="text-xs text-fg-3 tabular-nums">
                {issue.totalArticles} articles · {issue.communesCovered} communes
              </span>

              <div className="flex items-center gap-1.5 pt-1">
                <Chip
                  onPressedChange={() =>
                    onNavigate(`#/?issue=${issue.issueNumber}`)
                  }
                >
                  <Icon icon={Location} size={12} />
                  Sur la carte
                </Chip>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
