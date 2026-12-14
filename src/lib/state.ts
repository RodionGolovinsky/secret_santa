import type { Game } from '@prisma/client';

export type Phase =
  | 'REGISTRATION_OPEN'
  | 'REGISTRATION_CLOSED'
  | 'DRAW_COMPLETED'
  | 'GIFT_DAY'
  | 'COMPLETED';

/**
 * Derive the effective phase from stored status + timestamps.
 * Server is authoritative.
 */
export function effectivePhase(game: Pick<Game, 'status' | 'registrationEndsAt' | 'giftDate'>): Phase {
  const now = Date.now();
  const regEnds = new Date(game.registrationEndsAt).getTime();
  const gift = new Date(game.giftDate).getTime();
  const base = game.status as Phase;

  if (base === 'COMPLETED') return 'COMPLETED';
  if (base === 'DRAW_COMPLETED') {
    if (now >= gift && now < gift + 24 * 3600_000) return 'GIFT_DAY';
    if (now >= gift + 24 * 3600_000) return 'COMPLETED';
    return 'DRAW_COMPLETED';
  }
  if (base === 'REGISTRATION_OPEN' && now >= regEnds) return 'REGISTRATION_CLOSED';
  return base;
}

export function canRegister(game: Pick<Game, 'status' | 'registrationEndsAt' | 'giftDate'>): boolean {
  return effectivePhase(game) === 'REGISTRATION_OPEN';
}
