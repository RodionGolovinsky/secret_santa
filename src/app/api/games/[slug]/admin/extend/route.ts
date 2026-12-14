import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { z } from 'zod';

const schema = z.object({ registrationEndsAt: z.string().datetime() });

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  const drawn = await prisma.assignment.count({ where: { gameId: g.game.id } });
  if (drawn > 0) {
    return NextResponse.json({ error: 'Жеребьёвка уже проведена' }, { status: 400 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  await prisma.game.update({
    where: { id: g.game.id },
    data: {
      registrationEndsAt: new Date(parsed.data.registrationEndsAt),
      status: 'REGISTRATION_OPEN',
    },
  });
  return NextResponse.json({ ok: true });
}
