import { NextResponse } from 'next/server';
import { prisma } from './prisma';
import { requireAdmin } from './auth';

export async function guardAdmin(slug: string) {
  const game = await prisma.game.findUnique({ where: { slug } });
  if (!game) return { error: NextResponse.json({ error: 'Игра не найдена' }, { status: 404 }) };
  if (!requireAdmin(game.id))
    return { error: NextResponse.json({ error: 'Требуется вход' }, { status: 401 }) };
  return { game };
}
