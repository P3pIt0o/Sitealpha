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

// Les routes appelées par l'agent exigent un jeton partagé (variable NETTORA_AGENT_TOKEN).
export function agentAutorise(req: Request): boolean {
  const attendu = process.env.NETTORA_AGENT_TOKEN;
  if (!attendu) return false;
  return req.headers.get('authorization') === `Bearer ${attendu}`;
}
