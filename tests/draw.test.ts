import { describe, it, expect } from 'vitest';
import {
  assignPairs,
  distributeColors,
  runDraw,
  DrawImpossibleError,
} from '../src/lib/draw';

const mkIds = (n: number) => Array.from({ length: n }, (_, i) => `p${i + 1}`);

describe('classic draw', () => {
  it('14 participants: all unique, no self-assignments', () => {
    const ids = mkIds(14);
    const pairs = assignPairs({
      participantIds: ids,
      exclusions: [],
      forbidMutualPairs: false,
      colorIds: [],
    });
    expect(pairs).toHaveLength(14);
    const recipients = new Set(pairs.map((p) => p.recipientId));
    expect(recipients.size).toBe(14);
    for (const p of pairs) expect(p.santaId).not.toBe(p.recipientId);
  });

  it('respects one-way exclusion', () => {
    const ids = mkIds(14);
    const excl = [{ fromId: 'p1', toId: 'p2' }];
    for (let trial = 0; trial < 20; trial++) {
      const pairs = assignPairs({
        participantIds: ids,
        exclusions: excl,
        forbidMutualPairs: false,
        colorIds: [],
      });
      const p1 = pairs.find((p) => p.santaId === 'p1')!;
      expect(p1.recipientId).not.toBe('p2');
    }
  });

  it('respects two-way exclusions', () => {
    const ids = mkIds(14);
    const excl = [
      { fromId: 'p1', toId: 'p2' },
      { fromId: 'p2', toId: 'p1' },
    ];
    for (let trial = 0; trial < 20; trial++) {
      const pairs = assignPairs({
        participantIds: ids,
        exclusions: excl,
        forbidMutualPairs: false,
        colorIds: [],
      });
      expect(pairs.find((p) => p.santaId === 'p1')!.recipientId).not.toBe('p2');
      expect(pairs.find((p) => p.santaId === 'p2')!.recipientId).not.toBe('p1');
    }
  });

  it('forbidMutualPairs blocks 2-cycles', () => {
    const ids = mkIds(6);
    for (let trial = 0; trial < 50; trial++) {
      const pairs = assignPairs({
        participantIds: ids,
        exclusions: [],
        forbidMutualPairs: true,
        colorIds: [],
      });
      const map = new Map(pairs.map((p) => [p.santaId, p.recipientId]));
      for (const [s, r] of map) expect(map.get(r)).not.toBe(s);
    }
  });

  it('throws on impossible constraints', () => {
    // 2 people, each excluded from the only possible recipient.
    expect(() =>
      assignPairs({
        participantIds: ['a', 'b'],
        exclusions: [
          { fromId: 'a', toId: 'b' },
          { fromId: 'b', toId: 'a' },
        ],
        forbidMutualPairs: false,
        colorIds: [],
      }),
    ).toThrow(DrawImpossibleError);
  });
});

describe('color distribution', () => {
  it('14 colors, 14 santas: permutation (each exactly once)', () => {
    const santas = mkIds(14);
    const colors = Array.from({ length: 14 }, (_, i) => `c${i + 1}`);
    const map = distributeColors(santas, colors);
    const used = new Set(map.values());
    expect(used.size).toBe(14);
  });

  it('fewer colors than santas: distributes evenly', () => {
    const santas = mkIds(10);
    const colors = ['c1', 'c2', 'c3'];
    const map = distributeColors(santas, colors);
    const counts = new Map<string, number>();
    for (const c of map.values()) counts.set(c, (counts.get(c) ?? 0) + 1);
    const vals = [...counts.values()];
    expect(Math.max(...vals) - Math.min(...vals)).toBeLessThanOrEqual(1);
  });

  it('more colors than santas: subset chosen', () => {
    const santas = mkIds(5);
    const colors = Array.from({ length: 14 }, (_, i) => `c${i + 1}`);
    const map = distributeColors(santas, colors);
    expect(new Set(map.values()).size).toBe(5);
  });
});

describe('runDraw integration', () => {
  it('produces valid pairs with colors', () => {
    const ids = mkIds(14);
    const colors = Array.from({ length: 14 }, (_, i) => `c${i + 1}`);
    const result = runDraw({
      participantIds: ids,
      exclusions: [],
      forbidMutualPairs: false,
      colorIds: colors,
    });
    expect(result).toHaveLength(14);
    for (const r of result) {
      expect(r.santaId).not.toBe(r.recipientId);
      expect(r.colorId).toBeTruthy();
    }
  });
});
