import { NextResponse } from 'next/server'
import { sql, notificateurAutorise } from '@/lib/rdv/db'

export const dynamic = 'force-dynamic'

// Lu par le notificateur sur l'ordinateur de Clément : il envoie l'e-mail avec l'invitation agenda.
export async function GET(req: Request) {
  if (!(await notificateurAutorise(req))) return NextResponse.json({ erreur: 'non autorisé' }, { status: 401 })
  const rdv = await sql(`SELECT * FROM sa_rdv WHERE NOT notifie ORDER BY cree_le LIMIT 20`)
  return NextResponse.json({ rdv })
}

export async function POST(req: Request) {
  if (!(await notificateurAutorise(req))) return NextResponse.json({ erreur: 'non autorisé' }, { status: 401 })
  const brut = ((await req.json().catch(() => ({}))) as { id?: unknown }).id
  const id = Number(brut)
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ erreur: 'id manquant' }, { status: 400 })
  await sql('UPDATE sa_rdv SET notifie = true WHERE id = $1', [id])
  return NextResponse.json({ ok: true })
}
