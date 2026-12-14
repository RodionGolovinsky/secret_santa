import { PrismaClient } from '@prisma/client';
import { DEFAULT_PALETTE } from '../src/lib/colors';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

const names = [
  'Родион', 'Дана', 'Иван', 'Александр', 'Мария', 'Аня', 'Егор',
  'Лиза', 'Полина', 'Миша', 'Катя', 'Никита', 'София', 'Артём',
];

async function main() {
  if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_SEED) {
    console.log('Seeding disabled in production. Set ALLOW_SEED=1 to override.');
    return;
  }

  const slug = 'demo';
  await prisma.game.deleteMany({ where: { slug } });

  const regEnds = new Date();
  regEnds.setDate(regEnds.getDate() + 3);
  const giftDate = new Date();
  giftDate.setDate(giftDate.getDate() + 10);

  const game = await prisma.game.create({
    data: {
      slug,
      title: 'Рождественский вечер',
      description: 'Демо-игра на 14 участников. Christmas in Colors.',
      rules:
        'Будь внимателен к пожеланиям. Подарок должен соответствовать цвету. Бюджет — ориентир.',
      mode: 'COLORS',
      budget: '2000',
      currency: 'RUB',
      registrationEndsAt: regEnds,
      giftDate,
      forbidMutualPairs: true,
      colors: {
        create: DEFAULT_PALETTE.map((c, i) => ({
          name: c.name,
          hex: c.hex,
          metallic: c.metallic ?? null,
          sortOrder: i,
        })),
      },
      participants: {
        create: names.map((n) => ({
          name: n,
          token: randomBytes(24).toString('base64url'),
          wishes: 'Что-то приятное и со смыслом.',
        })),
      },
    },
  });
  console.log(`Seeded game "${game.title}" at /g/${game.slug}`);
  console.log('Participants:');
  const parts = await prisma.participant.findMany({ where: { gameId: game.id } });
  for (const p of parts) console.log(`  ${p.name}: /g/${game.slug}/p/${p.token}`);
}

main().finally(() => prisma.$disconnect());
