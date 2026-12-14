import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateParticipantSchema } from '@/lib/schemas';
import { canRegister } from '@/lib/state';
import { rateLimit } from '@/lib/ratelimit';

export async function PATCH(req: NextRequest, { params }: { params: { token: string } }) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!rateLimit(`part:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Слишком много запросов' }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = updateParticipantSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });

  const participant = await prisma.participant.findUnique({
    where: { token: params.token },
    include: { game: true },
  });
  if (!participant) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  if (!canRegister(participant.game)) {
    return NextResponse.json({ error: 'Регистрация закрыта, редактирование недоступно' }, { status: 403 });
  }

  await prisma.participant.update({
    where: { id: participant.id },
    data: {
      name: parsed.data.name,
      wishes: parsed.data.wishes ?? '',
      avoid: parsed.data.avoid ?? '',
    },
  });
  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  // mark viewed
  const participant = await prisma.participant.findUnique({ where: { token: params.token } });
  if (!participant) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  if (!participant.viewedAt) {
    await prisma.participant.update({ where: { id: participant.id }, data: { viewedAt: new Date() } });
  }
  return NextResponse.json({ ok: true });
}
