# Blog d'Eric Houzelle

Blog personnel construit avec [Astro](https://astro.build), publié sur GitHub Pages :
https://eric-houzelle.github.io/

## Écrire un article

Ajouter un fichier Markdown (`.md`) ou MDX (`.mdx`) dans `src/content/blog/` :

```markdown
---
title: "Titre de l'article"
description: 'Une phrase de résumé.'
pubDate: '2026-12-14'
# updatedDate: '2026-12-20'        # facultatif
# heroImage: '../../assets/image.jpg'  # facultatif
---

Le contenu de l'article…
```

Le nom du fichier donne l'URL : `mon-article.md` → `/blog/mon-article/`.

## Développement local

Il faut Node 24 (voir `.nvmrc`) :

```sh
nvm use
npm install
npm run dev       # http://localhost:4321
npm run build     # génère le site dans dist/
npm run preview   # sert dist/ en local
```

## Publication

Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`, qui construit le site et
le déploie sur GitHub Pages. On peut aussi le relancer à la main depuis l'onglet **Actions**.

## Structure

| Fichier                      | Rôle                                         |
| :--------------------------- | :------------------------------------------- |
| `src/consts.ts`              | Titre, description, auteur, lien GitHub      |
| `src/content/blog/`          | Les articles                                 |
| `src/pages/index.astro`      | Page d'accueil                               |
| `src/pages/about.astro`      | Page « À propos »                            |
| `src/components/`            | En-tête, pied de page, etc.                  |
| `src/styles/global.css`      | Styles globaux                               |
| `astro.config.mjs`           | Configuration Astro (URL du site, plugins)   |
