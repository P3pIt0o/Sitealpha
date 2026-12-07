import { sql, agentAutorise } from '@/lib/nettora/db';

export const dynamic = 'force-dynamic';

const STATUTS = ['à contacter', 'contacté', 'à relancer', 'rendez-vous', 'client', 'sans suite'];

function refus() {
  return Response.json({ erreur: 'Accès réservé à l’agent.' }, { status: 401 });
}

// L'agent récupère les demandes écrites dans le logiciel qu'il n'a pas encore traitées.
export async function GET(req: Request) {
  if (!(await agentAutorise(req))) return refus();
  const demandes = await sql(
    "SELECT id, texte, cree_le FROM messages WHERE auteur = 'vous' AND traite = false ORDER BY cree_le",
  );
  return Response.json({ demandes });
}

// L'agent écrit dans le logiciel : prospects, activités, e-mails, demandes traitées.
export async function POST(req: Request) {
  if (!(await agentAutorise(req))) return refus();
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, max = 2000) => (typeof b[k] === 'string' ? (b[k] as string).trim().slice(0, max) : null);

  switch (b.action) {
    case 'prospect': {
      const statut = STATUTS.includes(s('statut') ?? '') ? s('statut') : 'à contacter';
      const produits = Array.isArray(b.produits) ? (b.produits as unknown[]).filter((x) => typeof x === 'string').slice(0, 4) : [];
      const rows = await sql<{ id: number }>(
        `INSERT INTO prospects (entreprise, secteur, ville, site_web, source, contact_nom, contact_email, statut, raison, produits_conseilles, prochaine_action, telephone)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         ON CONFLICT (entreprise, ville) DO UPDATE SET
           statut = EXCLUDED.statut, raison = COALESCE(EXCLUDED.raison, prospects.raison),
           produits_conseilles = EXCLUDED.produits_conseilles, prochaine_action = EXCLUDED.prochaine_action,
           contact_email = COALESCE(EXCLUDED.contact_email, prospects.contact_email),
           telephone = COALESCE(EXCLUDED.telephone, prospects.telephone)
         RETURNING id`,
        [s('entreprise', 200), s('secteur', 80), s('ville', 80), s('site_web', 300), s('source', 300) ?? 'recherche publique',
         s('contact_nom', 120), s('contact_email', 200), statut, s('raison', 400), produits, s('prochaine_action', 10), s('telephone', 30)],
      );
      return Response.json({ id: rows[0]?.id });
    }
    case 'statut': {
      if (!STATUTS.includes(s('statut') ?? '')) return Response.json({ erreur: 'Statut inconnu.' }, { status: 400 });
      await sql('UPDATE prospects SET statut = $1, prochaine_action = $2 WHERE id = $3', [s('statut'), s('prochaine_action', 10), Number(b.prospect_id)]);
      return Response.json({ ok: true });
    }
    case 'activite': {
      await sql('INSERT INTO activites (prospect_id, auteur, type, resume) VALUES ($1, $2, $3, $4)', [
        b.prospect_id ? Number(b.prospect_id) : null, s('auteur', 60) ?? 'agent', s('type', 40) ?? 'note', s('resume', 600),
      ]);
      return Response.json({ ok: true });
    }
    case 'email': {
      const rows = await sql<{ id: number }>(
        `INSERT INTO emails (prospect_id, sens, destinataire, objet, corps, categorie, statut)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [b.prospect_id ? Number(b.prospect_id) : null, s('sens', 10) ?? 'sortant', s('destinataire', 200), s('objet', 300),
         s('corps', 8000), s('categorie', 40), s('statut', 20) ?? 'envoyé'],
      );
      return Response.json({ id: rows[0]?.id });
    }
    case 'traite': {
      const ids = Array.isArray(b.ids) ? (b.ids as unknown[]).map(Number).filter(Number.isFinite) : [];
      if (ids.length) await sql('UPDATE messages SET traite = true WHERE id = ANY($1::int[])', [ids]);
      return Response.json({ ok: true });
    }
    default:
      return Response.json({ erreur: 'Action inconnue.' }, { status: 400 });
  }
}
