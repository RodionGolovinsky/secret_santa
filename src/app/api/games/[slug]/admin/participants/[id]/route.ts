import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';

export async function DELETE(_req: Request, { params }: { params: { slug: string; id: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  await prisma.participant.deleteMany({ where: { id: params.id, gameId: g.game.id } });
  return NextResponse.json({ ok: true });
}
