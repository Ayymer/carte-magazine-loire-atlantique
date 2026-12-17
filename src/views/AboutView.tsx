import {
  ArrowRight,
  Book,
  Earth,
  Icon,
  Launch,
  Location,
  MapIcon,
} from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card, CardContent } from '@/components/lime/ui/card';
import { List, ListIcon, ListItem } from '@/components/lime/ui/list';
import { Separator } from '@/components/lime/ui/separator';
import { formatNumberFr, type CorpusMetrics } from '@/data/corpus';
import { cn } from '@/lib/lime/utils';

const OBSERVATORY_URL = 'https://ayymer.github.io/audit-magazine-loire-atlantique/';

export interface AboutViewProps {
  metrics: CorpusMetrics;
  hasActivePlayer: boolean;
  onNavigate: (hash: string) => void;
}

export function AboutView({ metrics, hasActivePlayer, onNavigate }: AboutViewProps) {
  return (
    <main
      className={cn(
        'mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pt-8 sm:px-6 sm:pt-12',
        hasActivePlayer ? 'pb-36' : 'pb-16'
      )}
    >
      <header className="flex flex-col gap-4">
        <Badge variant="neutral">Prototype Phase 2 · EDNA Media Design Lab</Badge>
        <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
          Le Mag’ à la carte
        </h1>
        <p className="text-base leading-normal text-fg-2">
          La bibliothèque est le produit. La carte est une entrée de découverte. Ce prototype
          explore comment prolonger le magazine papier de Loire-Atlantique sur le web ouvert : sans
          création de compte, sans réécriture forcée, avec des liens permanents partageables et une
          attention constante à l’accessibilité RGAA.
        </p>
      </header>

      {/* Verified 20-issue audit metrics as a clean Lime List (not equal stat cards) */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">
          Chiffres vérifiés de l’audit (N° 176 à N° 195)
        </h2>

        <List variant="grouped">
          <ListItem
            leading={<ListIcon icon={Book} tone="neutral" />}
            title="Corpus audité"
            description="20 numéros complets parus entre novembre 2022 et novembre 2026"
            trailing="960 pages"
          />
          <ListItem
            leading={<ListIcon icon={Earth} tone="neutral" />}
            title="Articles indexés en texte intégral"
            description="Tous consultables par lien permanent et recherche plein texte"
            trailing={formatNumberFr(metrics.total)}
          />
          <ListItem
            leading={<ListIcon icon={Location} tone="accent" />}
            title="Articles localisés sur la carte"
            description={`${formatNumberFr(metrics.communeUnique)} commune unique et ${formatNumberFr(metrics.multiCommunes)} multi-communes`}
            trailing={`${formatNumberFr(metrics.localized)} (${metrics.localizedPct} %)`}
          />
          <ListItem
            leading={<ListIcon icon={MapIcon} tone="neutral" />}
            title="Articles départementaux (Tout le 44)"
            description={`Plus ${metrics.delegation} articles à l’échelle d’une délégation (${metrics.delegationPct} %)`}
            trailing={`${formatNumberFr(metrics.departemental)} (${metrics.departementalPct} %)`}
          />
          <ListItem
            leading={<ListIcon icon={Location} tone="success" />}
            title="Couverture des 207 communes"
            description={`${metrics.communesUncovered} communes sans mention détectée (${formatNumberFr(metrics.uncoveredPopulation)} habitants INSEE 2023)`}
            trailing={`${metrics.communesCovered} / ${metrics.communesTotal} (${metrics.communesCoveredPct} %)`}
          />
        </List>
      </section>

      <Separator />

      {/* Editorial principles */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-fg">Principes éditoriaux et techniques</h2>
        <div className="flex flex-col gap-3 text-base leading-normal text-fg-2">
          <p>
            Le magazine papier reste au cœur du lien avec les habitantes et habitants. Le web vient
            en complément pour retrouver facilement un article par commune, suivre les sujets qui
            relient plusieurs communes entre elles et partager un article précis par son lien
            permanent.
          </p>
          <p>
            Les 346 articles départementaux qui ne se rattachent pas à une commune unique restent
            pleinement accessibles dans la bibliothèque, sans épingle artificielle sur la carte. De
            même, les 28 communes sans mention détectée sont assumées avec transparence et renvoient
            vers leur délégation et les sujets Tout le 44.
          </p>
          <p>
            La rubrique Podcasts présente une maquette honnête du futur format audio horizon 2029,
            sans aucune voix de synthèse : l’enregistrement par la rédaction relève d’une Phase 3.
          </p>
        </div>
      </section>

      {/* Companion Observatory link — single Lime primary CTA */}
      <Card variant="surface" className="p-6">
        <CardContent className="gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-lg font-semibold text-fg">
              Observatoire interactif de l’audit
            </h2>
            <p className="text-sm leading-normal text-fg-2">
              Consultez la méthodologie complète, le détail par délégation, la liste des 28
              communes sans mention et l’ensemble des visualisations issues de l’audit des 20
              numéros.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="lg"
              icon={<Icon icon={Launch} size={16} />}
              onClick={() => window.open(OBSERVATORY_URL, '_blank', 'noopener,noreferrer')}
            >
              Ouvrir l’observatoire
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => onNavigate('#/')}
            >
              Explorer la carte
              <Icon icon={ArrowRight} size={16} />
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
