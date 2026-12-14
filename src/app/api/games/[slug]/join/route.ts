import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { joinSchema } from '@/lib/schemas';
import { canRegister } from '@/lib/state';
import { randomToken } from '@/lib/crypto';
import { rateLimit } from '@/lib/ratelimit';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!rateLimit(`join:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Слишком много запросов' }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = joinSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });

  const game = await prisma.game.findUnique({ where: { slug: params.slug } });
  if (!game) return NextResponse.json({ error: 'Игра не найдена' }, { status: 404 });
  if (!canRegister(game)) {
    return NextResponse.json({ error: 'Регистрация закрыта' }, { status: 403 });
  }

  const token = randomToken();
  const p = await prisma.participant.create({
    data: {
      gameId: game.id,
      name: parsed.data.name,
      wishes: parsed.data.wishes ?? '',
      avoid: parsed.data.avoid ?? '',
      token,
    },
  });
  return NextResponse.json({ token: p.token });
}
