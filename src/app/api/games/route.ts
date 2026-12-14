import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createGameSchema } from '@/lib/schemas';
import { DEFAULT_PALETTE } from '@/lib/colors';
import { checkAdminPassword, createAdminSession } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!rateLimit(`create:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: 'Слишком много запросов' }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createGameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  }
  const { title, slug, mode, registrationEndsAt, giftDate, password } = parsed.data;

  if (!checkAdminPassword(password)) {
    return NextResponse.json({ error: 'Неверный пароль' }, { status: 401 });
  }
  const exists = await prisma.game.findUnique({ where: { slug } });
  if (exists) return NextResponse.json({ error: 'Этот идентификатор занят' }, { status: 409 });

  const game = await prisma.game.create({
    data: {
      title,
      slug,
      mode,
      registrationEndsAt: new Date(registrationEndsAt),
      giftDate: new Date(giftDate),
      rules:
        'Будь внимателен к пожеланиям. Подарок — приятный сюрприз, бюджет — ориентир, а не обязательство. Не раскрывай свою роль заранее.',
      colors: {
        create: DEFAULT_PALETTE.map((c, i) => ({
          name: c.name,
          hex: c.hex,
          metallic: c.metallic ?? null,
          sortOrder: i,
        })),
      },
    },
  });
  createAdminSession(game.id);
  return NextResponse.json({ slug: game.slug });
}
