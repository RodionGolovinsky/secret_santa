import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { effectivePhase } from '@/lib/state';
import { ParticipantView } from './ParticipantView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ParticipantPage({
  params,
}: {
  params: { slug: string; token: string };
}) {
  const participant = await prisma.participant.findUnique({
    where: { token: params.token },
    include: {
      game: {
        include: { colors: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });
  if (!participant || participant.game.slug !== params.slug) notFound();

  const phase = effectivePhase(participant.game);

  let revealData: {
    recipientName: string;
    wishes: string;
    avoid: string;
    color: { name: string; hex: string; metallic: string | null } | null;
    budget: string | null;
    currency: string;
    giftDate: string;
  } | null = null;

  if (phase === 'DRAW_COMPLETED' || phase === 'GIFT_DAY' || phase === 'COMPLETED') {
    const assignment = await prisma.assignment.findUnique({
      where: { santaId: participant.id },
      include: {
        recipient: { select: { name: true, wishes: true, avoid: true } },
        color: true,
      },
    });
    if (assignment) {
      revealData = {
        recipientName: assignment.recipient.name,
        wishes: assignment.recipient.wishes,
        avoid: assignment.recipient.avoid,
        color: assignment.color
          ? {
              name: assignment.color.name,
              hex: assignment.color.hex,
              metallic: assignment.color.metallic,
            }
          : null,
        budget: participant.game.budget,
        currency: participant.game.currency,
        giftDate: participant.game.giftDate.toISOString(),
      };
    }
  }

  return (
    <ParticipantView
      slug={participant.game.slug}
      token={participant.token}
      participant={{
        id: participant.id,
        name: participant.name,
        wishes: participant.wishes,
        avoid: participant.avoid,
      }}
      phase={phase}
      registrationEndsAt={participant.game.registrationEndsAt.toISOString()}
      giftDate={participant.game.giftDate.toISOString()}
      gameTitle={participant.game.title}
      reveal={revealData}
    />
  );
}
