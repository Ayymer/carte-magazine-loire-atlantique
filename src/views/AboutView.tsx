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

const OBSERVATORY_URL = 'https://observatoire-mag44.aymericfremont.com/';
const OFFICIAL_ARCHIVES_URL =
  'https://www.loire-atlantique.fr/44/nos-magazines/tous-les-magazines-loire-atlantique/c_1340623';
const LICENCE_OUVERTE_URL = 'https://www.data.gouv.fr/pages/legal/licences/etalab-2-0';
const PUBLISHER_URL = 'https://aymericfremont.com';
const EXTERNAL_LINK_CLASS =
  'font-medium text-fg underline decoration-line-strong underline-offset-4 transition-colors duration-(--dur-instant) hover:decoration-fg';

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

      <Separator />

      {/* Credits, licenses and legal/privacy notice */}
      <section className="flex flex-col gap-6" aria-labelledby="credits-mentions-heading">
        <h2 id="credits-mentions-heading" className="text-lg font-semibold text-fg">
          Crédits, licences et mentions légales
        </h2>

        <Card variant="outline" className="p-5">
          <CardContent className="gap-1.5">
            <h3 className="text-base font-semibold text-fg">Statut du projet (non officiel)</h3>
            <p className="text-sm leading-normal text-fg-2">
              Prototype académique indépendant réalisé en 2026 dans le cadre du Master Media Design
              Lab à l’École de design Nantes Atlantique (EDNA · Projet long, Groupe 1). Ce site
              n’est pas un service officiel du Département de Loire-Atlantique et n’engage pas la
              collectivité.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-fg">Crédits et liens</h3>
          <Card variant="surface" className="p-0">
            <dl className="divide-y divide-line">
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Conception et développement</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href="https://aymericfremont.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    Aymeric Fremont
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Cadre pédagogique</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href="https://www.lecolededesign.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    École de design Nantes Atlantique (EDNA · Media Design Lab)
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Observatoire d’audit associé</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href={OBSERVATORY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    observatoire-mag44.aymericfremont.com
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Code source (MIT)</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href="https://github.com/Ayymer/carte-magazine-loire-atlantique"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    github.com/Ayymer/carte-magazine-loire-atlantique
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Système de design</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href="https://design.how/systems/lime"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    Lime
                  </a>{' '}
                  (
                  <a
                    href="https://github.com/arla6ka/design.how"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    github.com/arla6ka/design.how
                  </a>
                  )
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Archives officielles du magazine</dt>
                <dd className="text-sm text-fg-2 sm:text-end">
                  <a
                    href={OFFICIAL_ARCHIVES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    loire-atlantique.fr (tous les magazines)
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-fg">Données territoriales</dt>
                <dd className="text-sm leading-normal text-fg-2 sm:text-end">
                  <strong className="font-semibold text-fg">INSEE</strong> (populations légales
                  2023, décret de décembre 2025 en vigueur au 1er janvier 2026) &amp;{' '}
                  <strong className="font-semibold text-fg">IGN / Etalab · Admin Express COG 2026</strong>{' '}
                  (contours des 207 communes, millésime au 1er janvier 2026), sous{' '}
                  <a
                    href={LICENCE_OUVERTE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={EXTERNAL_LINK_CLASS}
                  >
                    Licence Ouverte 2.0
                  </a>
                  .
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-base font-semibold text-fg">
              Contenus éditoriaux et demande de retrait
            </h3>
            <p className="text-sm leading-normal text-fg-2">
              Les articles, extraits, titres et photographies issus du magazine{' '}
              <em className="italic text-fg">Loire-Atlantique</em> (#176–#195, publiés sur les{' '}
              <a
                href={OFFICIAL_ARCHIVES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK_CLASS}
              >
                archives officielles du Département
              </a>
              ) restent la propriété exclusive du{' '}
              <strong className="font-semibold text-fg">Département de Loire-Atlantique</strong>, de
              ses journalistes et de ses photographes. Ils sont présentés strictement dans le cadre
              de ce prototype académique non commercial (balise <code>noindex, nofollow</code>), et seront retirés ou
              restreints sans délai sur simple demande du Département de Loire-Atlantique ou de tout
              ayant droit via{' '}
              <a
                href={PUBLISHER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK_CLASS}
              >
                aymericfremont.com
              </a>
              .
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <h3 className="text-base font-semibold text-fg">
              Éditeur, hébergement et confidentialité (LCEN / RGPD)
            </h3>
            <p className="text-sm leading-normal text-fg-2">
              <strong className="font-semibold text-fg">Éditeur et contact :</strong> Aymeric
              Fremont (
              <a
                href={PUBLISHER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={EXTERNAL_LINK_CLASS}
              >
                aymericfremont.com
              </a>
              ).{' '}
              <strong className="font-semibold text-fg">Hébergement :</strong> GitHub Inc., 88 Colin
              P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis (GitHub Pages).
            </p>
            <p className="text-sm leading-normal text-fg-2">
              <strong className="font-semibold text-fg">
                Aucun traceur analytique ni cookie publicitaire côté application
              </strong>{' '}
              ; seules la préférence de thème clair/sombre (
              <code className="font-mono text-sm text-fg">localStorage</code>) et l’état de session
              de l’interface carte (<code className="font-mono text-sm text-fg">sessionStorage</code>
              ) sont enregistrés localement dans le navigateur.{' '}
              <strong className="font-semibold text-fg">Données techniques standards :</strong>{' '}
              GitHub Pages journalise les adresses IP à des fins de sécurité, et les
              polices sont chargées depuis{' '}
              <strong className="font-semibold text-fg">Google Fonts</strong>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
