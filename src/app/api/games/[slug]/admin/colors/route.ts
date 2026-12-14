import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';
import { colorSchema } from '@/lib/schemas';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  const parsed = colorSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  const count = await prisma.color.count({ where: { gameId: g.game.id } });
  await prisma.color.create({
    data: {
      gameId: g.game.id,
      name: parsed.data.name,
      hex: parsed.data.hex,
      metallic: parsed.data.metallic ?? null,
      sortOrder: count,
    },
  });
  return NextResponse.json({ ok: true });
}
