import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { gameSettingsSchema } from '@/lib/schemas';
import { guardAdmin } from '@/lib/adminGuard';

export async function PATCH(req: NextRequest, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  const body = await req.json().catch(() => null);
  const parsed = gameSettingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
  const d = parsed.data;
  await prisma.game.update({
    where: { id: g.game.id },
    data: {
      title: d.title,
      description: d.description ?? '',
      rules: d.rules ?? '',
      mode: d.mode,
      budget: d.budget ?? null,
      currency: d.currency ?? 'RUB',
      registrationEndsAt: new Date(d.registrationEndsAt),
      giftDate: new Date(d.giftDate),
      forbidMutualPairs: d.forbidMutualPairs,
    },
  });
  return NextResponse.json({ ok: true });
}
