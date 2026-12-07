import { sql, dbPrete } from './db';

export type Produit = { ref: string; nom: string; usage: string; cible: string; conditionnement: string; argument: string };
export type Prospect = {
  id: number; entreprise: string; secteur: string; ville: string; site_web: string | null; source: string;
  contact_nom: string | null; contact_email: string | null; telephone: string | null; statut: string; raison: string | null;
  produits_conseilles: string[]; prochaine_action: string | null; cree_le: string;
};
export type Activite = { id: number; prospect_id: number | null; entreprise: string | null; auteur: string; type: string; resume: string; cree_le: string };
export type Email = { id: number; prospect_id: number | null; sens: string; destinataire: string; objet: string; corps: string; categorie: string | null; statut: string; cree_le: string };
export type Message = { id: number; canal: string; auteur: string; texte: string; cree_le: string };

export type Etat = {
  pret: boolean;
  produits: Produit[];
  prospects: Prospect[];
  activites: Activite[];
  emails: Email[];
  messages: Message[];
};

export async function lireEtat(): Promise<Etat> {
  if (!dbPrete()) return { pret: false, produits: [], prospects: [], activites: [], emails: [], messages: [] };
  const [produits, prospects, activites, emails, messages] = await Promise.all([
    sql<Produit>('SELECT ref, nom, usage, cible, conditionnement, argument FROM produits ORDER BY ref'),
    sql<Prospect>(
      `SELECT * FROM prospects ORDER BY
         CASE statut WHEN 'à relancer' THEN 0 WHEN 'à contacter' THEN 1 WHEN 'contacté' THEN 2 WHEN 'rendez-vous' THEN 3 ELSE 4 END,
         cree_le DESC LIMIT 200`,
    ),
    sql<Activite>(
      `SELECT a.id, a.prospect_id, p.entreprise, a.auteur, a.type, a.resume, a.cree_le
         FROM activites a LEFT JOIN prospects p ON p.id = a.prospect_id
        ORDER BY a.cree_le DESC LIMIT 60`,
    ),
    sql<Email>('SELECT * FROM emails ORDER BY cree_le DESC LIMIT 60'),
    sql<Message>("SELECT id, canal, auteur, texte, cree_le FROM messages ORDER BY cree_le DESC LIMIT 40"),
  ]);
  return { pret: true, produits, prospects, activites, emails, messages: messages.reverse() };
}
