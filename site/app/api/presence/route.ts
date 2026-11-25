/**
 * Présence en direct (pour l'écran F3) : chaque onglet envoie un battement toutes les ~20 s.
 * On compte les onglets vus il y a moins de 40 s, sur le site et sur la même page.
 *
 * Stockage en mémoire du serveur : exact sur un serveur unique (`next start`, VPS).
 * Sur un hébergement serverless (plusieurs instances), brancher un KV (Redis / Upstash) ici.
 */
type Peer = { t: number; path: string };

const g = globalThis as unknown as { __presence?: Map<string, Peer> };
const peers = (g.__presence ??= new Map<string, Peer>());
const TTL = 40_000;
const MAX = 10_000; // garde-fou mémoire

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; path?: unknown; leave?: unknown } | null;
  const id = body?.id;
  if (typeof id !== "string" || !/^[\w-]{8,64}$/.test(id)) return Response.json({ error: "id" }, { status: 400 });
  const path = typeof body?.path === "string" ? body.path.slice(0, 120) : "/";
  const now = Date.now();

  if (body?.leave) peers.delete(id);
  else if (peers.has(id) || peers.size < MAX) peers.set(id, { t: now, path });

  let site = 0;
  let page = 0;
  for (const [k, p] of peers) {
    if (now - p.t > TTL) {
      peers.delete(k);
      continue;
    }
    site++;
    if (p.path === path) page++;
  }
  return Response.json({ site, page }, { headers: { "Cache-Control": "no-store" } });
}
