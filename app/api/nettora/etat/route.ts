import { lireEtat } from '@/lib/nettora/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return Response.json(await lireEtat());
  } catch {
    return Response.json({ erreur: 'La base de démonstration ne répond pas. Réessayez dans un instant.' }, { status: 503 });
  }
}
