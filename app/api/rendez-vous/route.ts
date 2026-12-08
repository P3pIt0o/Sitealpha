import { NextResponse } from 'next/server'
import { sql, dbPrete } from '@/lib/rdv/db'
import { creneauxPossibles, regrouper } from '@/lib/rdv/creneaux'

export const dynamic = 'force-dynamic'

async function occupes(): Promise<Set<string>> {
  const rows = await sql<{ t: string }>(
    `SELECT to_char(debut AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.000"Z"') t FROM sa_indispo WHERE debut > now()
     UNION SELECT to_char(debut AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.000"Z"') FROM sa_rdv WHERE debut > now()`,
  )
  return new Set(rows.map((r) => r.t))
}

export async function GET() {
  if (!dbPrete()) return NextResponse.json({ jours: [] })
  return NextResponse.json({ jours: regrouper(creneauxPossibles(), await occupes()) })
}

const court = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>
  if (court(b.site, 10)) return NextResponse.json({ ok: true }) // piège à robots
  const iso = court(b.creneau, 40)
  const nom = court(b.nom, 80)
  const email = court(b.email, 120)
  if (!nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ erreur: 'Indiquez votre nom et une adresse e-mail valide.' }, { status: 400 })
  if (!creneauxPossibles().some((c) => c.iso === iso))
    return NextResponse.json({ erreur: 'Ce créneau n’est plus proposé. Choisissez-en un autre.' }, { status: 409 })
  if ((await occupes()).has(iso))
    return NextResponse.json({ erreur: 'Ce créneau vient d’être pris. Choisissez-en un autre.' }, { status: 409 })
  const rows = await sql(
    `INSERT INTO sa_rdv (debut, nom, entreprise, email, telephone, besoin, secteur, taille, message)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (debut) DO NOTHING RETURNING id`,
    [iso, nom, court(b.entreprise, 120), email, court(b.telephone, 40), court(b.besoin, 60), court(b.secteur, 60), court(b.taille, 40), court(b.message, 1500)],
  )
  if (!rows.length) return NextResponse.json({ erreur: 'Ce créneau vient d’être pris. Choisissez-en un autre.' }, { status: 409 })
  return NextResponse.json({ ok: true })
}
