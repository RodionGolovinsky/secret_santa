import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { randomToken } from '@/lib/crypto';
import { z } from 'zod';

const schema = z.object({ name: z.string().trim().min(1).max(60) });

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  await prisma.participant.create({
    data: { gameId: g.game.id, name: parsed.data.name, token: randomToken() },
  });
  return NextResponse.json({ ok: true });
}
