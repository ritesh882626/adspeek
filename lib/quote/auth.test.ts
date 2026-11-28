import { describe, it, expect, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import {
  verifyTeamCredentials,
  createSessionToken,
  verifySessionToken,
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginAttempts,
} from './auth';

describe('AdsPeek Quote Builder — Auth & Security Module', () => {
  const testEmail = 'rep@adspeek.in';
  const testPassword = 'SecretPassword123!';
  let passwordHash: string;

  beforeEach(() => {
    passwordHash = bcrypt.hashSync(testPassword, 10);
    process.env.TEAM_USERS = JSON.stringify([
      {
        email: testEmail,
        name: 'Alex Sharma',
        passwordHash,
      },
    ]);
    process.env.SESSION_SECRET = 'super-secret-key-that-is-at-least-32-chars-long!';
  });

  it('authenticates valid team credentials', async () => {
    const user = await verifyTeamCredentials(testEmail, testPassword);
    expect(user).not.toBeNull();
    expect(user?.email).toBe(testEmail);
    expect(user?.name).toBe('Alex Sharma');
  });

  it('rejects invalid password', async () => {
    const user = await verifyTeamCredentials(testEmail, 'WrongPassword');
    expect(user).toBeNull();
  });

  it('rejects unknown email', async () => {
    const user = await verifyTeamCredentials('unknown@adspeek.in', testPassword);
    expect(user).toBeNull();
  });

  it('creates and verifies a signed 12-hour JWT session token', async () => {
    const user = { email: testEmail, name: 'Alex Sharma' };
    const token = await createSessionToken(user);
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);

    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe(testEmail);
    expect(verified?.name).toBe('Alex Sharma');
  });

  it('rejects tampered JWT tokens', async () => {
    const user = { email: testEmail, name: 'Alex Sharma' };
    const token = await createSessionToken(user);
    const tampered = token.slice(0, -5) + 'xxxxx';

    const verified = await verifySessionToken(tampered);
    expect(verified).toBeNull();
  });

  it('throws in production when SESSION_SECRET is missing or shorter than 32 chars', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    delete process.env.SESSION_SECRET;
    const user = { email: testEmail, name: 'Alex Sharma' };

    await expect(createSessionToken(user)).rejects.toThrow('SESSION_SECRET is missing or too short');

    process.env.SESSION_SECRET = 'short-secret';
    await expect(createSessionToken(user)).rejects.toThrow('SESSION_SECRET is missing or too short');
  });

  it('rate limits failed login attempts after 5 failures', () => {
    const testIp = '192.168.1.100';
    clearLoginAttempts(testIp);

    expect(checkLoginRateLimit(testIp)).toBe(true);

    // Record 4 failed attempts
    for (let i = 0; i < 4; i++) {
      recordFailedLogin(testIp);
      expect(checkLoginRateLimit(testIp)).toBe(true);
    }

    // 5th failed attempt
    recordFailedLogin(testIp);
    expect(checkLoginRateLimit(testIp)).toBe(false);

    // Clear attempts resets limit
    clearLoginAttempts(testIp);
    expect(checkLoginRateLimit(testIp)).toBe(true);
  });
});
