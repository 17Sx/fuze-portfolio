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

## Données en direct

Le site se met à jour tout seul, côté serveur (`site/lib/live.ts`) :

- **Nouvelles vidéos** : flux RSS des chaînes, rafraîchis toutes les 5 min. Ça ne coûte aucun quota d'API.
- **Abonnés, vues, nombre de vidéos** : 1 appel à l'API YouTube pour les 12 chaînes (1 unité), au plus toutes les 5 min sur la page Vidéos et toutes les heures sur la page Chiffres. Dans le pire cas, ça fait environ 310 unités par jour, sur 10 000 gratuites.
- Si YouTube ne répond pas, le site utilise les fichiers JSON de `site/data/`.

En local, la clé se met dans `site/.env.local` : `YT_API_KEY=...`. Au déploiement, il faut définir la variable d'environnement `YT_API_KEY` sur l'hébergeur. Sans elle, les vidéos restent en direct mais les chiffres viennent du JSON.

## Mettre à jour les données

Il faut une clé API YouTube Data v3 dans un fichier `.env` à la racine : `YT_API_KEY=...`. Ce fichier n'est jamais versionné.

```bash
node --env-file=.env scripts/fetch_youtube.mjs
node scripts/build_stats.mjs
node scripts/build_series.mjs
node scripts/build_channel_videos.mjs
cd site && npm run data:sync
```
