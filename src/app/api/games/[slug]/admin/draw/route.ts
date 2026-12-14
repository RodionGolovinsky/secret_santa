import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { runDraw, DrawImpossibleError } from '@/lib/draw';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;

  const body = await req.json().catch(() => ({}));
  const force = Boolean(body?.force);

  // Reserve the draw lock atomically to prevent concurrent runs.
  const locked = await prisma.game.updateMany({
    where: { id: g.game.id, drawLock: false },
    data: { drawLock: true },
  });
  if (locked.count === 0) {
    return NextResponse.json({ error: 'Жеребьёвка уже выполняется' }, { status: 409 });
  }

  try {
    const existing = await prisma.assignment.count({ where: { gameId: g.game.id } });
    if (existing > 0 && !force) {
      return NextResponse.json(
        { error: 'Жеребьёвка уже проведена. Для повторной подтвердите действие.' },
        { status: 400 },
      );
    }

    const [participants, colors, exclusions] = await Promise.all([
      prisma.participant.findMany({ where: { gameId: g.game.id }, select: { id: true } }),
      prisma.color.findMany({ where: { gameId: g.game.id }, select: { id: true } }),
      prisma.exclusion.findMany({ where: { gameId: g.game.id }, select: { fromId: true, toId: true } }),
    ]);

    if (participants.length < 2) {
      return NextResponse.json({ error: 'Нужно минимум два участника' }, { status: 400 });
    }

    let results;
    try {
      results = runDraw({
        participantIds: participants.map((p) => p.id),
        exclusions,
        forbidMutualPairs: g.game.forbidMutualPairs,
        colorIds: g.game.mode === 'COLORS' ? colors.map((c) => c.id) : [],
      });
    } catch (e) {
      if (e instanceof DrawImpossibleError) {
        return NextResponse.json(
          { error: 'Распределение невозможно при текущих ограничениях. Пересмотрите их.' },
          { status: 400 },
        );
      }
      throw e;
    }

    await prisma.$transaction([
      prisma.assignment.deleteMany({ where: { gameId: g.game.id } }),
      prisma.participant.updateMany({ where: { gameId: g.game.id }, data: { viewedAt: null } }),
      prisma.assignment.createMany({
        data: results.map((r) => ({
          gameId: g.game.id,
          santaId: r.santaId,
          recipientId: r.recipientId,
          colorId: r.colorId,
        })),
      }),
      prisma.game.update({
        where: { id: g.game.id },
        data: { status: 'DRAW_COMPLETED' },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } finally {
    await prisma.game.update({ where: { id: g.game.id }, data: { drawLock: false } });
  }
}
