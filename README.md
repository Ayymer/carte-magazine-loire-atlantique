# Le Mag' 44 — Prototype interactif

Prototype web interactif (v3) explorant comment prolonger le magazine papier du Département de Loire-Atlantique sur le web ouvert, sans compte ni réécriture forcée.
Conçu autour d’une bibliothèque éditoriale complète et d’une carte schématique plein écran des 207 communes, il offre des liens permanents partageables, une recherche instantanée et une interface accessible conforme au design system Lime.

## Liens

- **Prototype en ligne :** [ayymer.github.io/carte-magazine-loire-atlantique](https://ayymer.github.io/carte-magazine-loire-atlantique/)
- **Observatoire éditorial & territorial associé :** [observatoire-mag44.aymericfremont.com](https://observatoire-mag44.aymericfremont.com/)
- **Portfolio :** [aymericfremont.com](https://aymericfremont.com)

> [!IMPORTANT]
> **Avertissement — projet académique non officiel**
> Ce prototype indépendant a été réalisé en 2026 dans le cadre du Master Media Design Lab à l’École de design Nantes Atlantique (EDNA · Projet long, Groupe 1). Il ne constitue pas un service officiel du Département de Loire-Atlantique et n’engage pas la collectivité.

## Aperçu du prototype (v3)

- **Carte schématique plein écran haute densité** : rendu vectoriel fluide en HTML5 Canvas (`Path2D`) couvrant les **207 communes** de Loire-Atlantique, visualisation des **arcs multi-communes**, filtrage par numéro et **recherche instantanée** (`Cmd+K` / `Ctrl+K`).
- **Bibliothèque complète des 20 numéros** : corpus vérifié du **#176 au #195** regroupant **1 153 articles en texte intégral** (dont **785 localisés** sur une ou plusieurs communes, **22 à l’échelle d’une délégation** et **346 sujets départementaux « Tout le 44 »**), chacun doté d’un lien permanent partageable.
- **Aperçu honnête du format audio humain** : rubrique *Podcasts* présentant une maquette transparente du futur format audio lu par la rédaction (horizon 2029), **sans aucune voix de synthèse**.
- **Interface Lime (clair & sombre)** : composants et jetons issus du design system [Lime](https://design.how/systems/lime), contrastes WCAG AA vérifiés en thèmes clair et sombre, navigation au clavier et préférence de thème stockée uniquement en local (`localStorage`).

## Stack technique

- **Frontend :** React 19, TypeScript 5.8, Vite 6
- **Styles & UI :** Tailwind CSS 4, design system [Lime](https://design.how/systems/lime) (`@base-ui/react`, `@carbon/icons-react`, `class-variance-authority`)
- **Cartographie :** HTML5 Canvas (`Path2D`) et géométries communales statiques
- **Qualité & déploiement :** ESLint avec configuration Lime (`lime.eslint.config.mjs`), déploiement continu sur GitHub Pages

## Lancer le projet en local

Prérequis : Node.js 22+ et npm.

```bash
# Installer les dépendances exactes
npm ci

# Lancer le serveur de développement Vite
npm run dev

# Vérifier les types TypeScript et générer le build de production
npm run build

# Vérifier le respect des règles du design system Lime
npx eslint -c lime.eslint.config.mjs .
```

## Crédits & sources

- **Conception et développement :** [Aymeric Fremont](https://aymericfremont.com)
- **Cadre pédagogique :** [École de design Nantes Atlantique (EDNA · Media Design Lab)](https://www.lecolededesign.com/) — Master Media Design Lab, Projet long (Groupe 1, 2026)
- **Observatoire d’audit associé :** [observatoire-mag44.aymericfremont.com](https://observatoire-mag44.aymericfremont.com/)
- **Système de design :** [Lime](https://design.how/systems/lime) ([github.com/arla6ka/design.how](https://github.com/arla6ka/design.how))
- **Données territoriales et démographiques :** **INSEE 2023** (populations légales) & **IGN / Etalab — Admin Express** (contours des 207 communes)
- **Contenus éditoriaux d’origine :** **Département de Loire-Atlantique** (magazine *Loire-Atlantique*, numéros #176 à #195)

## Licences

- **Code source du prototype :** distribué sous licence **MIT** — voir le fichier [LICENSE](./LICENSE) (`Copyright (c) 2026 Aymeric Fremont`).
- **Données géographiques et démographiques (INSEE 2023, IGN / Etalab — Admin Express) :** distribuées sous **Licence Ouverte / Open Licence 2.0 (Etalab)**.
- **Articles, extraits, titres, couvertures et photographies du magazine *Loire-Atlantique* (#176–#195) :** tous droits réservés au **Département de Loire-Atlantique**, à ses journalistes et à ses photographes ; reproduits exclusivement dans le cadre de ce prototype académique de recherche.
