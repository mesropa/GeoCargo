import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const created = await prisma.request.create({
      data: {
        name: String(body.name ?? ''),
        phone: String(body.phone ?? ''),
        fromCity: String(body.fromCity ?? ''),
        toCity: String(body.toCity ?? ''),
        trailerType: String(body.trailerType ?? ''),
      },
    })

    return NextResponse.json({ ok: true, created })
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'Server error' }, { status: 500 })
  }
}
