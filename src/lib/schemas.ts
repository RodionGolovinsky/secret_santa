import { z } from 'zod';

export const joinSchema = z.object({
  name: z.string().trim().min(1).max(60),
  wishes: z.string().max(500).optional().default(''),
  avoid: z.string().max(500).optional().default(''),
});

export const updateParticipantSchema = joinSchema;

export const gameSettingsSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(500).optional().default(''),
  rules: z.string().max(2000).optional().default(''),
  mode: z.enum(['CLASSIC', 'COLORS']),
  budget: z.string().max(40).optional().nullable(),
  currency: z.string().max(10).optional().default('RUB'),
  registrationEndsAt: z.string().datetime(),
  giftDate: z.string().datetime(),
  forbidMutualPairs: z.boolean().default(false),
});

export const colorSchema = z.object({
  name: z.string().min(1).max(40),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  metallic: z.enum(['gold', 'silver']).nullable().optional(),
});

export const exclusionSchema = z.object({
  fromId: z.string().min(1),
  toId: z.string().min(1),
  bidirectional: z.boolean().default(false),
});

export const adminLoginSchema = z.object({
  gameSlug: z.string().min(1),
  password: z.string().min(1),
});

export const createGameSchema = z.object({
  title: z.string().min(1).max(120),
  slug: z.string().regex(/^[a-z0-9-]{3,40}$/),
  mode: z.enum(['CLASSIC', 'COLORS']).default('COLORS'),
  registrationEndsAt: z.string().datetime(),
  giftDate: z.string().datetime(),
  password: z.string().min(1),
});
