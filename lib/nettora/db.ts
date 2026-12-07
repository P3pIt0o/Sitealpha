// Accès à la base de la démo Nettora via l'API HTTP de Neon (aucune dépendance ajoutée).
// La chaîne de connexion vient de la variable d'environnement posée par Vercel Storage.

const CONN =
  process.env.NETTORA_DATABASE_URL ??
  process.env.NETTORA_POSTGRES_URL ??
  process.env.NETTORA_URL ??
  process.env.DATABASE_URL ??
  '';

export function dbPrete(): boolean {
  return CONN.startsWith('postgres');
}

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  if (!dbPrete()) throw new Error('Base de démonstration non configurée');
  const host = new URL(CONN.replace(/^postgres(ql)?:/, 'https:')).hostname;
  const res = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': CONN },
    body: JSON.stringify({ query, params }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Requête refusée (${res.status})`);
  const data = (await res.json()) as { rows: T[] };
  return data.rows;
}

// Les routes de l'agent exigent un jeton. Seule son empreinte SHA-256 est en base (table agent_cles) :
// le jeton lui-même ne quitte jamais l'ordinateur de l'agent.
export async function agentAutorise(req: Request): Promise<boolean> {
  const h = req.headers.get('authorization') ?? '';
  if (!h.startsWith('Bearer ') || h.length < 40 || !dbPrete()) return false;
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(h.slice(7)));
  const empreinte = Array.from(new Uint8Array(octets), (b) => b.toString(16).padStart(2, '0')).join('');
  const rows = await sql('SELECT 1 FROM agent_cles WHERE empreinte = $1', [empreinte]);
  return rows.length > 0;
}
