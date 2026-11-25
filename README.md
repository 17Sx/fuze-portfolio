# Portfolio Fuze III

Site portfolio de Fuze III (Next.js) : accueil en bento, Vidéos par chaîne, Projets, Chiffres.

## Structure

- `site/` : le site Next.js
- `scripts/` : récupération et préparation des données YouTube
- `data/` : données brutes et préparées
- `moodboard/` : moodboard photo et direction artistique

## Lancer le site

```bash
cd site
npm install
npm run dev
```

## Mettre à jour les données

Il faut une clé API YouTube Data v3 dans un fichier `.env` à la racine : `YT_API_KEY=...`. Ce fichier n'est jamais versionné.

```bash
node --env-file=.env scripts/fetch_youtube.mjs
node scripts/build_stats.mjs
node scripts/build_series.mjs
node scripts/build_channel_videos.mjs
cd site && npm run data:sync
```
