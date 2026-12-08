// Accès à la base des rendez-vous via l'API HTTP de Neon (aucune dépendance ajoutée).
const CONN =
  process.env.NETTORA_DATABASE_URL ?? process.env.NETTORA_POSTGRES_URL ?? process.env.DATABASE_URL ?? ''

export function dbPrete(): boolean {
  return CONN.startsWith('postgres')
}

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  if (!dbPrete()) throw new Error('Base non configurée')
  const host = new URL(CONN.replace(/^postgres(ql)?:/, 'https:')).hostname
  const res = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': CONN },
    body: JSON.stringify({ query, params }),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Requête refusée (${res.status})`)
  return ((await res.json()) as { rows: T[] }).rows
}

// Le notificateur (ordinateur de Clément) s'authentifie par jeton ; seule son empreinte est en base.
export async function notificateurAutorise(req: Request): Promise<boolean> {
  const h = req.headers.get('authorization') ?? ''
  if (!h.startsWith('Bearer ') || h.length < 40 || !dbPrete()) return false
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(h.slice(7)))
  const empreinte = Array.from(new Uint8Array(octets), (b) => b.toString(16).padStart(2, '0')).join('')
  return (await sql('SELECT 1 FROM agent_cles WHERE empreinte = $1', [empreinte])).length > 0
}
