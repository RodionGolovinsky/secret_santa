// Draw algorithm: randomized backtracking.
// Inputs are abstract so we can unit-test without Prisma.

export type Exclusion = { fromId: string; toId: string };
export type DrawInput = {
  participantIds: string[];
  exclusions: Exclusion[];
  forbidMutualPairs: boolean;
  colorIds: string[]; // empty => classic mode
  seed?: () => number; // injectable rng for tests
};

export type DrawResult = {
  santaId: string;
  recipientId: string;
  colorId: string | null;
};

type Rng = () => number;
const defaultRng: Rng = Math.random;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class DrawImpossibleError extends Error {
  constructor() {
    super('Распределение невозможно при текущих ограничениях.');
  }
}

/**
 * Finds a valid santa->recipient assignment using randomized backtracking.
 * Returns pairs; throws DrawImpossibleError if none exists.
 */
export function assignPairs(input: DrawInput): { santaId: string; recipientId: string }[] {
  const rng = input.seed ?? defaultRng;
  const { participantIds, exclusions, forbidMutualPairs } = input;
  const n = participantIds.length;
  if (n < 2) throw new DrawImpossibleError();

  const forbidden = new Map<string, Set<string>>();
  for (const id of participantIds) forbidden.set(id, new Set([id]));
  for (const e of exclusions) {
    forbidden.get(e.fromId)?.add(e.toId);
  }

  // Order santas by most constrained (fewest allowed recipients) first for faster pruning.
  const order = [...participantIds].sort(
    (a, b) => (forbidden.get(b)!.size) - (forbidden.get(a)!.size),
  );

  const used = new Set<string>();
  const result = new Map<string, string>(); // santa -> recipient

  function backtrack(i: number): boolean {
    if (i === order.length) return true;
    const santa = order[i];
    const banned = forbidden.get(santa)!;
    const candidates = shuffle(
      participantIds.filter((r) => !used.has(r) && !banned.has(r)),
      rng,
    );
    for (const r of candidates) {
      if (forbidMutualPairs) {
        const reverse = result.get(r);
        if (reverse === santa) continue;
      }
      // Feasibility lookahead: ensure remaining santas still have at least one choice.
      used.add(r);
      result.set(santa, r);
      if (feasibleRemaining(i + 1)) {
        if (backtrack(i + 1)) return true;
      }
      used.delete(r);
      result.delete(santa);
    }
    return false;
  }

  function feasibleRemaining(startIdx: number): boolean {
    for (let k = startIdx; k < order.length; k++) {
      const s = order[k];
      const banned = forbidden.get(s)!;
      let any = false;
      for (const r of participantIds) {
        if (used.has(r) || banned.has(r)) continue;
        if (forbidMutualPairs && result.get(r) === s) continue;
        any = true;
        break;
      }
      if (!any) return false;
    }
    return true;
  }

  if (!backtrack(0)) throw new DrawImpossibleError();
  return order.map((s) => ({ santaId: s, recipientId: result.get(s)! }));
}

/**
 * Distribute colors across santas. Independent of recipient assignment.
 * - When colors === santas: permutation, each color used once.
 * - Fewer colors than santas: distribute evenly; same color may repeat.
 * - More colors than santas: random subset.
 */
export function distributeColors(
  santaIds: string[],
  colorIds: string[],
  rng: Rng = defaultRng,
): Map<string, string> {
  const map = new Map<string, string>();
  if (colorIds.length === 0) return map;
  const santas = shuffle(santaIds, rng);
  const n = santas.length;
  const m = colorIds.length;
  if (m >= n) {
    const chosen = shuffle(colorIds, rng).slice(0, n);
    santas.forEach((s, i) => map.set(s, chosen[i]));
    return map;
  }
  // m < n: round-robin shuffled colors across shuffled santas.
  // Guarantees count difference ≤ 1 across colors.
  const cShuf = shuffle(colorIds, rng);
  santas.forEach((s, i) => map.set(s, cShuf[i % m]));
  return map;
}

export function runDraw(input: DrawInput): DrawResult[] {
  const pairs = assignPairs(input);
  const colors = distributeColors(
    pairs.map((p) => p.santaId),
    input.colorIds,
    input.seed,
  );
  return pairs.map((p) => ({
    santaId: p.santaId,
    recipientId: p.recipientId,
    colorId: colors.get(p.santaId) ?? null,
  }));
}
