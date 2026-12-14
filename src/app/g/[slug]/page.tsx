import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Countdown } from '@/components/Countdown';
import { ParticipantsList } from '@/components/ParticipantsList';
import { Palette } from '@/components/Palette';
import { JoinForm } from '@/components/JoinForm';
import { effectivePhase, canRegister } from '@/lib/state';

export const dynamic = 'force-dynamic';

export default async function GamePage({ params }: { params: { slug: string } }) {
  const game = await prisma.game.findUnique({
    where: { slug: params.slug },
    include: {
      participants: { orderBy: { createdAt: 'asc' }, select: { id: true, name: true } },
      colors: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!game) notFound();

  const phase = effectivePhase(game);
  const register = canRegister(game);
  const dateFmt = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 md:py-16 space-y-12">
      <header className="text-center space-y-4 animate-fadeUp">
        <div className="text-xs uppercase tracking-widest text-gold-400/80">Тайный Санта</div>
        <h1 className="text-5xl md:text-7xl font-display text-cream-50">{game.title}</h1>
        {game.description && (
          <p className="text-cream-200/70 max-w-2xl mx-auto text-lg">{game.description}</p>
        )}
      </header>

      <section className="text-center space-y-4">
        <div className="text-xs uppercase tracking-widest text-cream-200/50">
          {phase === 'REGISTRATION_OPEN'
            ? 'До окончания регистрации'
            : phase === 'REGISTRATION_CLOSED'
            ? 'Ждём жеребьёвки'
            : phase === 'DRAW_COMPLETED'
            ? 'До вручения подарков'
            : phase === 'GIFT_DAY'
            ? 'День подарков'
            : 'Игра завершена'}
        </div>
        <div className="flex justify-center">
          <Countdown
            target={
              phase === 'REGISTRATION_OPEN' ? game.registrationEndsAt : game.giftDate
            }
          />
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="glass p-5">
          <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">
            День подарков
          </div>
          <div className="text-xl text-cream-50 font-display">{dateFmt.format(game.giftDate)}</div>
        </div>
        {game.budget && (
          <div className="glass p-5">
            <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">Бюджет</div>
            <div className="text-xl text-cream-50 font-display">
              {game.budget} {game.currency}
            </div>
          </div>
        )}
        <div className="glass p-5">
          <div className="text-xs uppercase tracking-widest text-cream-200/50 mb-2">Участников</div>
          <div className="text-xl text-cream-50 font-display">{game.participants.length}</div>
        </div>
      </section>

      {game.rules && (
        <section className="glass p-6">
          <h2 className="text-2xl font-display mb-3">Правила</h2>
          <div className="text-cream-200/85 whitespace-pre-wrap leading-relaxed">{game.rules}</div>
        </section>
      )}

      {game.mode === 'COLORS' && game.colors.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-display">Палитра</h2>
          <p className="text-cream-200/60 text-sm max-w-2xl">
            Каждому Санте случайно достаётся цвет. Подарок должен ему соответствовать — упаковка,
            сам предмет или деталь. Какой цвет у кого — секрет до дня подарков.
          </p>
          <Palette colors={game.colors} />
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-display">Участники</h2>
        <ParticipantsList names={game.participants.map((p) => p.name)} />
      </section>

      <section className="text-center pt-4">
        <JoinForm gameSlug={game.slug} canRegister={register} />
      </section>
    </main>
  );
}
