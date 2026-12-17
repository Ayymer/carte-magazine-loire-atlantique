import { useEffect, useState } from 'react';
import { Icon, Menu, Moon, Search, Sun } from '@/components/lime/icon';
import { Button } from '@/components/lime/ui/button';
import { List, ListItem } from '@/components/lime/ui/list';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/lime/ui/sheet';
import { Switch } from '@/components/lime/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/lime/ui/tooltip';
import { cn } from '@/lib/lime/utils';
import type { Route } from '@/lib/router';

export interface TopNavProps {
  route: Route;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigate: (hash: string) => void;
}

interface NavItem {
  id: 'map' | 'articles' | 'podcasts' | 'magazine' | 'about';
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'map', label: 'Carte', href: '#/' },
  { id: 'articles', label: 'Articles', href: '#/articles' },
  { id: 'podcasts', label: 'Podcasts', href: '#/podcasts' },
  { id: 'magazine', label: "Le Mag'", href: '#/magazine' },
  { id: 'about', label: 'À propos', href: '#/a-propos' },
];

function isRouteActive(route: Route, id: NavItem['id']): boolean {
  if (id === 'map') return route.name === 'map';
  if (id === 'articles') return route.name === 'articles' || route.name === 'article';
  if (id === 'podcasts') return route.name === 'podcasts';
  if (id === 'magazine') return route.name === 'magazine' || route.name === 'magazine-issue';
  return route.name === 'about';
}

export function TopNav({
  route,
  theme,
  onToggleTheme,
  onOpenSearch,
  onNavigate,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isMap = route.name === 'map';

  useEffect(() => {
    if (isMap) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMap]);

  return (
    <>
      <header
        className={cn(
          isMap
            ? 'pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-3 pt-3 sm:px-5 sm:pt-4'
            : cn(
                'sticky top-0 z-30 w-full bg-page transition-colors duration-(--dur-fast)',
                scrolled && 'border-b border-line'
              )
        )}
      >
        <div
          className={cn(
            'flex h-14 items-center justify-between gap-3',
            isMap
              ? 'pointer-events-auto w-full max-w-5xl rounded-control border border-line bg-raised px-3 shadow-card sm:px-4'
              : 'mx-auto w-full max-w-6xl px-4 sm:px-6'
          )}
        >
          {/* Brand (left) */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/');
            }}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control px-1.5 text-base font-semibold tracking-tight text-fg"
          >
            <span>Le Mag’ 44</span>
            <span className="sr-only">Loire-Atlantique, Bibliothèque et Carte</span>
          </a>

          {/* Primary links (center, 5 items max) */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(route, item.id);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className={cn(
                    'inline-flex h-(--control-sm) items-center rounded-control px-3 text-sm font-medium whitespace-nowrap transition-colors duration-(--dur-instant)',
                    active
                      ? 'bg-surface-2 text-fg'
                      : 'text-fg-2 hover:bg-surface hover:text-fg'
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Utility actions (right) */}
          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Rechercher dans les 1 153 articles et 207 communes (Commande K)"
                    icon={<Icon icon={Search} size={16} />}
                    onClick={onOpenSearch}
                  />
                }
              >
                <span className="hidden sm:inline">Rechercher</span>
                <kbd className="hidden rounded-sm bg-page px-1.5 py-0.5 font-mono text-xs text-fg-3 lg:inline">
                  ⌘K
                </kbd>
              </TooltipTrigger>
              <TooltipContent side="bottom">Recherche rapide (⌘K)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
                    onClick={onToggleTheme}
                  />
                }
              >
                <Icon icon={theme === 'dark' ? Sun : Moon} size={20} />
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
              </TooltipContent>
            </Tooltip>

            {/* Mobile menu trigger */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Ouvrir le menu de navigation"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Icon icon={Menu} size={20} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation Sheet (always mounted per dialog-controlled rule) */}
      <Sheet side="bottom" open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Le Mag’ 44</SheetTitle>
            <SheetDescription>
              Bibliothèque et carte des 20 derniers numéros (#176 à #195)
            </SheetDescription>
          </SheetHeader>
          <SheetBody className="pb-6">
            <List variant="grouped">
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(route, item.id);
                return (
                  <ListItem
                    key={item.id}
                    title={item.label}
                    trailing={active ? <span className="text-xs text-fg-3">Actuel</span> : undefined}
                    chevron
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate(item.href);
                    }}
                  />
                );
              })}
              <ListItem
                title="Thème sombre"
                description="Bascule entre le mode clair et le mode sombre"
                trailing={
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={onToggleTheme}
                    aria-label="Activer le thème sombre"
                  />
                }
              />
            </List>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </>
  );
}
