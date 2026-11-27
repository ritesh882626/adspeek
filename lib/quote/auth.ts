import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { TeamUser, SessionUser } from './types';

export const COOKIE_NAME = 'adspeek_team_session';
export const SESSION_DURATION_HOURS = 12;

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32) {
      throw new Error('SESSION_SECRET is missing or too short');
    }
    return new TextEncoder().encode(secret);
  }
  return new TextEncoder().encode(secret || 'adspeek-fallback-secret-key-32-chars-long!');
}

function getTeamUsers(): TeamUser[] {
  try {
    const raw = process.env.TEAM_USERS;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('[auth] Failed to parse TEAM_USERS env var', err);
    return [];
  }
}

// In-memory rate limiting for login attempts: 5 failed attempts per IP per 15 minutes
const loginAttempts = new Map<string, { count: number; expires: number }>();

export function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.expires < now) {
    return true; // Not rate limited
  }
  return record.count < 5;
}

export function recordFailedLogin(ip: string) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || record.expires < now) {
    loginAttempts.set(ip, { count: 1, expires: now + 15 * 60 * 1000 });
  } else {
    record.count += 1;
  }
}

export function clearLoginAttempts(ip: string) {
  loginAttempts.delete(ip);
}

export async function verifyTeamCredentials(email: string, password: string): Promise<SessionUser | null> {
  const users = getTeamUsers();
  const normalizedEmail = (email || '').trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !user.passwordHash) {
    return null;
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return null;
  }

  return {
    email: user.email,
    name: user.name,
  };
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const secret = getSecretKey();
  const token = await new SignJWT({ email: user.email, name: user.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
    .sign(secret);
  return token;
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const secret = getSecretKey();
    const { payload } = await jwtVerify(token, secret);
    if (!payload.email || !payload.name) return null;
    return {
      email: String(payload.email),
      name: String(payload.name),
    };
  } catch {
    return null;
  }
}
