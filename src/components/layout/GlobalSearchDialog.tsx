import { useEffect, useMemo, useState } from 'react';
import { Document, Icon, Location, Search } from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/lime/ui/dialog';
import {
  Empty,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { Input } from '@/components/lime/ui/input';
import { List, ListIcon, ListItem } from '@/components/lime/ui/list';
import { Separator } from '@/components/lime/ui/separator';
import {
  normalizeText,
  type CommuneStats,
  type CorpusArticle,
} from '@/data/corpus';

export interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  corpus: CorpusArticle[];
  communeStats: CommuneStats[];
  onNavigate: (hash: string) => void;
}

export function GlobalSearchDialog({
  open,
  onOpenChange,
  corpus,
  communeStats,
  onNavigate,
}: GlobalSearchDialogProps) {
  const [query, setQuery] = useState('');

  // Reset search text when closed
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const trimmed = normalizeText(query.trim());

  const matchingCommunes = useMemo(() => {
    if (!trimmed) {
      return [...communeStats]
        .sort((a, b) => b.articleCount - a.articleCount)
        .slice(0, 5);
    }
    return communeStats
      .filter(
        (s) =>
          normalizeText(s.commune.name).includes(trimmed) ||
          s.commune.postalCode.startsWith(trimmed) ||
          normalizeText(s.delegationName).includes(trimmed)
      )
      .sort((a, b) => b.articleCount - a.articleCount)
      .slice(0, 6);
  }, [communeStats, trimmed]);

  const matchingArticles = useMemo(() => {
    if (!trimmed) {
      return corpus.filter((a) => a.isCuratedPhoto).slice(0, 6);
    }
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return corpus
      .filter((a) => {
        const hay = normalizeText(
          `${a.title} ${a.rubrique} ${a.communes.join(' ')} ${a.issueLabel} ${a.excerpt}`
        );
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 12);
  }, [corpus, trimmed]);

  const hasResults = matchingCommunes.length > 0 || matchingArticles.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Rechercher dans Le Mag’ 44</DialogTitle>
          <DialogDescription>
            Explorez les 1 153 articles des 20 derniers numéros et les 207 communes de
            Loire-Atlantique.
          </DialogDescription>
        </DialogHeader>

        <Input
          autoFocus
          aria-label="Rechercher un article, un sujet ou une commune"
          placeholder="Commune, sujet, collège, mobilité, numéro..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {!hasResults ? (
          <Empty>
            <EmptyIcon>
              <Icon icon={Search} size={24} />
            </EmptyIcon>
            <EmptyTitle>Aucun résultat</EmptyTitle>
            <EmptyDescription>
              Essayez un autre mot-clé, un nom de commune ou un numéro de magazine.
            </EmptyDescription>
          </Empty>
        ) : (
          <div className="flex max-h-96 flex-col gap-4 overflow-y-auto overscroll-contain pe-1">
            {matchingCommunes.length > 0 && (
              <section className="flex flex-col gap-2">
                <h2 className="text-lg font-semibold text-fg">
                  {trimmed ? 'Communes correspondantes' : 'Communes les plus citées'}
                </h2>
                <List variant="grouped">
                  {matchingCommunes.map((stat) => (
                    <ListItem
                      key={stat.commune.code}
                      leading={<ListIcon icon={Location} tone="accent" />}
                      title={stat.commune.name}
                      description={`${stat.delegationName} · ${stat.commune.postalCode}`}
                      trailing={
                        <Badge variant={stat.articleCount > 0 ? 'neutral' : 'outline'}>
                          {stat.articleCount} art.
                        </Badge>
                      }
                      chevron
                      onClick={() => {
                        onOpenChange(false);
                        onNavigate(`#/?commune=${encodeURIComponent(stat.commune.code)}`);
                      }}
                    />
                  ))}
                </List>
              </section>
            )}

            {matchingCommunes.length > 0 && matchingArticles.length > 0 && <Separator />}

            {matchingArticles.length > 0 && (
              <section className="flex flex-col gap-2">
                <h2 className="text-lg font-semibold text-fg">
                  {trimmed ? 'Articles correspondants' : 'Reportages illustrés du N° 195'}
                </h2>
                <List variant="grouped">
                  {matchingArticles.map((article) => (
                    <ListItem
                      key={article.id}
                      leading={<ListIcon icon={Document} tone="neutral" />}
                      title={article.title}
                      description={`${article.issueLabel} · ${article.rubrique} · ${article.primaryCommune}`}
                      chevron
                      onClick={() => {
                        onOpenChange(false);
                        onNavigate(`#/articles/${encodeURIComponent(article.slug)}`);
                      }}
                    />
                  ))}
                </List>
              </section>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
