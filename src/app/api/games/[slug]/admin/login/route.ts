import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAdminPassword, createAdminSession } from '@/lib/auth';
import { rateLimit } from '@/lib/ratelimit';

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!rateLimit(`admin-login:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Слишком много попыток' }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!checkAdminPassword(password)) {
    return NextResponse.json({ error: 'Неверный пароль' }, { status: 401 });
  }
  const game = await prisma.game.findUnique({ where: { slug: params.slug } });
  if (!game) return NextResponse.json({ error: 'Игра не найдена' }, { status: 404 });
  createAdminSession(game.id);
  return NextResponse.json({ ok: true });
}
