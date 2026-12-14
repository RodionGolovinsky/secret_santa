import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { AdminPanel } from './AdminPanel';
import { effectivePhase } from '@/lib/state';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ params }: { params: { slug: string } }) {
  const game = await prisma.game.findUnique({
    where: { slug: params.slug },
    include: {
      participants: { orderBy: { createdAt: 'asc' } },
      colors: { orderBy: { sortOrder: 'asc' } },
      exclusions: true,
      assignments: { select: { santaId: true } },
    },
  });
  if (!game) notFound();

  if (!requireAdmin(game.id)) {
    redirect(`/g/${params.slug}/admin/login`);
  }

  const viewedCount = await prisma.participant.count({
    where: { gameId: game.id, viewedAt: { not: null } },
  });

  return (
    <AdminPanel
      game={{
        id: game.id,
        slug: game.slug,
        title: game.title,
        description: game.description,
        rules: game.rules,
        mode: game.mode as 'CLASSIC' | 'COLORS',
        status: game.status,
        phase: effectivePhase(game),
        budget: game.budget,
        currency: game.currency,
        registrationEndsAt: game.registrationEndsAt.toISOString(),
        giftDate: game.giftDate.toISOString(),
        forbidMutualPairs: game.forbidMutualPairs,
      }}
      participants={game.participants.map((p) => ({
        id: p.id,
        name: p.name,
        token: p.token,
        viewedAt: p.viewedAt?.toISOString() ?? null,
      }))}
      colors={game.colors.map((c) => ({
        id: c.id,
        name: c.name,
        hex: c.hex,
        metallic: c.metallic,
      }))}
      exclusions={game.exclusions}
      drawDone={game.assignments.length > 0}
      viewedCount={viewedCount}
    />
  );
}
