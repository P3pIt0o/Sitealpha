import { sql, agentAutorise } from '@/lib/nettora/db';

export const dynamic = 'force-dynamic';

// Message écrit dans le logiciel (par vous) ou réponse de l'agent (jeton exigé).
export async function POST(req: Request) {
  let body: { texte?: unknown; canal?: unknown; auteur?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ erreur: 'Message illisible.' }, { status: 400 });
  }
  const texte = typeof body.texte === 'string' ? body.texte.trim().slice(0, 1500) : '';
  if (!texte) return Response.json({ erreur: 'Écrivez un message avant d’envoyer.' }, { status: 400 });

  const agent = await agentAutorise(req);
  const canal = agent && body.canal === 'discord' ? 'discord' : 'logiciel';
  // L'agent recopie aussi dans le logiciel les demandes reçues sur Discord (auteur « vous », déjà traitées).
  const auteur = agent && body.auteur !== 'vous' ? 'agent' : 'vous';
  const rows = await sql<{ id: number }>(
    'INSERT INTO messages (canal, auteur, texte, traite) VALUES ($1, $2, $3, $4) RETURNING id',
    [canal, auteur, texte, agent],
  );
  return Response.json({ id: rows[0]?.id });
}
