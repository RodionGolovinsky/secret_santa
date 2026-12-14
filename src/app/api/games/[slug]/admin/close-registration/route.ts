import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/adminGuard';

export async function POST(_req: Request, { params }: { params: { slug: string } }) {
  const g = await guardAdmin(params.slug);
  if ('error' in g) return g.error;
  await prisma.game.update({
    where: { id: g.game.id },
    data: { status: 'REGISTRATION_CLOSED', registrationEndsAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
