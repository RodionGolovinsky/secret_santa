import { cookies } from 'next/headers';
import { sign, verifySigned, timingSafeEqStr } from './crypto';

const COOKIE = 'ss_admin';
const MAX_AGE = 60 * 60 * 12; // 12h

export function createAdminSession(gameId: string) {
  const payload = `${gameId}.${Date.now()}`;
  const sig = sign(payload);
  cookies().set(COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function clearAdminSession() {
  cookies().delete(COOKIE);
}

export function getAdminGameId(): string | null {
  const c = cookies().get(COOKIE)?.value;
  if (!c) return null;
  const parts = c.split('.');
  if (parts.length !== 3) return null;
  const [gameId, ts, sig] = parts;
  if (!verifySigned(`${gameId}.${ts}`, sig)) return null;
  if (Date.now() - Number(ts) > MAX_AGE * 1000) return null;
  return gameId;
}

export function checkAdminPassword(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return timingSafeEqStr(input, pw);
}

export function requireAdmin(gameId: string): boolean {
  return getAdminGameId() === gameId;
}
