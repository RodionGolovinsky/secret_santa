import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { DEFAULT_PALETTE } from '@/lib/colors';

export async function POST(_req: Request, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  await prisma.$transaction([
    prisma.color.deleteMany({ where: { gameId: g.game.id } }),
    prisma.color.createMany({
      data: DEFAULT_PALETTE.map((c, i) => ({
        gameId: g.game.id,
        name: c.name,
        hex: c.hex,
        metallic: c.metallic ?? null,
        sortOrder: i,
      })),
    }),
  ]);
  return NextResponse.json({ ok: true });
}
