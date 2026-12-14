import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { exclusionSchema } from '@/lib/schemas';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  const parsed = exclusionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  const { fromId, toId, bidirectional } = parsed.data;
  if (fromId === toId) return NextResponse.json({ error: 'Нельзя указать одного и того же' }, { status: 400 });

  const pairs = bidirectional
    ? [{ fromId, toId }, { fromId: toId, toId: fromId }]
    : [{ fromId, toId }];

  await prisma.$transaction(
    pairs.map((p) =>
      prisma.exclusion.upsert({
        where: { gameId_fromId_toId: { gameId: g.game.id, fromId: p.fromId, toId: p.toId } },
        create: { gameId: g.game.id, fromId: p.fromId, toId: p.toId },
        update: {},
      }),
    ),
  );
  return NextResponse.json({ ok: true });
}
