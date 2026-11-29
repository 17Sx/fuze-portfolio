# Fuze III — portfolio fan

Site portfolio non officiel de [Fuze III](https://www.youtube.com/@FuzeIII) : ses chaînes, ses vidéos, ses projets et ses chiffres.

**En ligne : [fuze.17sx.me](https://fuze.17sx.me)**

> Site fait par un fan, sans lien avec Fuze III, Blockmedia ou Paladium.

## Ce qu'il y a dedans

- **Accueil** en bento : dernière vidéo, Paladium, projets, chiffres, et Didier qu'on peut attraper, lancer et caresser.
- **Vidéos** : les chaînes une par une (vidéos et shorts, récentes ou plus vues).
- **Projets** : serveurs, sociétés, livres et événements, avec liens vers les pages d'achat.
- **Chiffres** : abonnés en direct, vues ou heures publiées, cumulées ou chaîne par chaîne, filtrables par type et par chaîne.
- Des easter eggs : touche F3, taper « didier », la console du navigateur, la page 404…

## Stack

- [Next.js 16](https://nextjs.org) (App Router, `cacheComponents`), React 19, TypeScript
- Tailwind CSS v4
- Graphiques et effets en canvas, tramage ordonné (Bayer 4×4), sans librairie
- Hébergé sur Vercel

## Structure

| Dossier | Contenu |
|---|---|
| `site/` | le site Next.js |
| `scripts/` | récupération et préparation des données YouTube |
| `data/` | données brutes (`youtube.json`) et préparées |
| `moodboard/` | images de référence de la direction artistique |

## Lancer le site

```bash
cd site
npm install
npm run dev
```

Le site marche sans clé API : il utilise alors les données JSON de `site/data/`.

## Données en direct

Côté serveur (`site/lib/live.ts`) :

- **Nouvelles vidéos** : flux RSS publics des chaînes, rafraîchis toutes les 5 min (aucun quota d'API).
- **Abonnés, vues, nombre de vidéos** : un seul appel `channels.list` à l'API YouTube pour toutes les chaînes (1 unité), au plus toutes les 5 min sur Vidéos et toutes les heures sur Chiffres. Au pire ~310 unités par jour, sur 10 000 gratuites.
- Si YouTube ne répond pas, le site retombe sur les fichiers JSON.

Pour activer les chiffres en direct, mettre une clé YouTube Data API v3 dans `site/.env.local` (en local) ou dans les variables d'environnement de l'hébergeur :

```bash
YT_API_KEY=...
```

## Mettre à jour les données

Avec une clé dans un fichier `.env` à la racine (jamais versionné) :

```bash
node --env-file=.env scripts/fetch_youtube.mjs
node scripts/build_stats.mjs
node scripts/build_series.mjs
node scripts/build_channel_videos.mjs
node scripts/build_channel_years.mjs
cd site && npm run data:sync
```

Les scripts se lancent depuis la racine du repo.

## Droits

Le code est publié pour être lu et pour apprendre, **sans licence** : tous droits réservés.

Les noms, logos, images, miniatures, stickers, couvertures et personnages (Fuze III, Didier, Paladium…) appartiennent à Fuze III et à leurs auteurs respectifs. Ils ne sont pas réutilisables. Pour tout retrait, ouvrir une issue.

Fait par [@17SX](https://17sx.me).
