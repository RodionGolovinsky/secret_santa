import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const games = await prisma.game.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: { slug: true, title: true, status: true },
  });

  return (
    <main className="max-w-3xl mx-auto px-6 py-24">
      <h1 className="text-5xl md:text-6xl font-display font-semibold text-cream-50">
        Тайный Санта
      </h1>
      <p className="text-cream-200/70 mt-4 text-lg">
        Эстетичная рождественская жеребьёвка. Создайте игру или откройте приглашение по ссылке.
      </p>

      <div className="mt-10 glass p-6">
        <h2 className="text-2xl font-display mb-4">Создать игру</h2>
        <p className="text-cream-200/60 text-sm mb-4">
          Для создания новой игры откройте{' '}
          <Link className="text-gold-400 underline" href="/new">
            страницу создания
          </Link>
          .
        </p>
      </div>

      {games.length > 0 && (
        <div className="mt-8 glass p-6">
          <h3 className="text-xl font-display mb-3">Недавние игры</h3>
          <ul className="space-y-2">
            {games.map((g) => (
              <li key={g.slug}>
                <Link href={`/g/${g.slug}`} className="text-cream-100 hover:text-gold-400">
                  {g.title}
                </Link>
                <span className="ml-2 text-xs text-cream-200/40">{g.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
