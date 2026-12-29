import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify, createRemoteJWKSet } from 'jose';
import { getCrmData, CrmActor, CrmArea, CrmMe, CrmOp, CrmRole } from './data';
import { isCrmEnabled } from './env';

export const CRM_COOKIE_NAME = 'adspeek_crm';
export const CLIENT_COOKIE_NAME = 'adspeek_client';
export const OAUTH_COOKIE_NAME = 'adspeek_crm_oauth';

const TEAM_TTL_SECONDS = 12 * 60 * 60;
const CLIENT_TTL_SECONDS = 30 * 24 * 60 * 60;

const ROLE_MATRIX: Record<CrmRole, Partial<Record<CrmArea, { see: boolean; do: boolean }>>> = {
  Owner: {
    Overview: { see: true, do: true },
    Leads: { see: true, do: true },
    Quotes: { see: true, do: true },
    Clients: { see: true, do: true },
    Projects: { see: true, do: true },
    Payments: { see: true, do: true },
    Expenses: { see: true, do: true },
    Settings: { see: true, do: true },
  },
  'Project lead': {
    Overview: { see: true, do: false },
    Quotes: { see: true, do: false },
    Clients: { see: true, do: true },
    Projects: { see: true, do: true },
    Payments: { see: true, do: false },
  },
  Sales: {
    Overview: { see: true, do: false },
    Leads: { see: true, do: true },
    Quotes: { see: true, do: true },
    Clients: { see: true, do: false },
    Projects: { see: true, do: false },
    Payments: { see: true, do: false },
  },
  Accounts: {
    Overview: { see: true, do: false },
    Quotes: { see: true, do: false },
    Clients: { see: true, do: false },
    Projects: { see: true, do: false },
    Payments: { see: true, do: true },
    Expenses: { see: true, do: true },
  },
  Developer: {
    Clients: { see: true, do: false },
    Projects: { see: true, do: true },
  },
};

export function canRoleAccess(role: string | undefined, area: CrmArea, op: CrmOp): boolean {
  if (!role || !(role in ROLE_MATRIX)) return false;
  const perm = ROLE_MATRIX[role as CrmRole]?.[area];
  if (!perm) return false;
  return op === 'see' ? perm.see : perm.do;
}

function getCrmSecretKey(): Uint8Array {
  const secret = process.env.CRM_SESSION_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32) {
      throw new Error('CRM_SESSION_SECRET is missing or too short (minimum 32 chars)');
    }
    return new TextEncoder().encode(secret);
  }
  return new TextEncoder().encode(secret || 'adspeek-crm-dev-secret-key-at-least-32-chars!');
}

export async function createCrmSessionToken(me: Pick<CrmMe, 'email' | 'name' | 'role' | 'sessionVersion'>): Promise<string> {
  return new SignJWT({
    kind: 'team',
    email: me.email,
    name: me.name,
    role: me.role,
    sv: me.sessionVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${TEAM_TTL_SECONDS}s`)
    .sign(getCrmSecretKey());
}

export async function verifyCrmSessionToken(token: string): Promise<{
  email: string;
  name: string;
  role: CrmRole;
  sessionVersion: number;
} | null> {
  try {
    const { payload } = await jwtVerify(token, getCrmSecretKey());
    if (payload.kind !== 'team' || !payload.email || !payload.role || typeof payload.sv !== 'number') {
      return null;
    }
    const role = String(payload.role);
    if (!(role in ROLE_MATRIX)) return null;
    return {
      email: String(payload.email),
      name: String(payload.name || payload.email),
      role: role as CrmRole,
      sessionVersion: payload.sv,
    };
  } catch {
    return null;
  }
}

const meCheckCache = new Map<string, { me: CrmMe | null; expiresAt: number }>();

export function __clearMeCheckCacheForTests() {
  meCheckCache.clear();
}

async function getFreshMe(email: string): Promise<CrmMe | null> {
  const key = email.toLowerCase();
  const cached = meCheckCache.get(key);
  if (cached && Date.now() < cached.expiresAt) return cached.me;
  const me = await getCrmData().getMe(email);
  // A failed lookup is not remembered, so one slow answer from Google cannot lock someone out for a minute.
  if (me) meCheckCache.set(key, { me, expiresAt: Date.now() + 60_000 });
  return me;
}

export type RequireActorResult =
  | { ok: true; actor: CrmActor; me: CrmMe }
  | { ok: false; status: 404 | 401 | 403; error: string };

export async function requireTeamSession(
  cookieTokenOverride?: string
): Promise<RequireActorResult> {
  if (!isCrmEnabled()) {
    return { ok: false, status: 404, error: 'Not found' };
  }

  let token = cookieTokenOverride;
  if (token === undefined) {
    const jar = await cookies();
    token = jar.get(CRM_COOKIE_NAME)?.value;
  }
  if (!token) {
    return { ok: false, status: 401, error: 'Sign in required' };
  }

  const parsed = await verifyCrmSessionToken(token);
  if (!parsed) {
    return { ok: false, status: 401, error: 'Invalid or expired session' };
  }

  const me = await getFreshMe(parsed.email);
  if (!me || me.status !== 'Active') {
    return { ok: false, status: 401, error: 'Ask the owner for access' };
  }

  if (me.role !== parsed.role || me.sessionVersion !== parsed.sessionVersion) {
    return { ok: false, status: 401, error: 'Session ended because access changed' };
  }

  return {
    ok: true,
    actor: {
      kind: 'team',
      email: me.email,
      name: me.name,
      role: me.role,
      sessionVersion: me.sessionVersion,
    },
    me,
  };
}

export async function requireActor(
  area: CrmArea,
  op: CrmOp = 'see',
  cookieTokenOverride?: string
): Promise<RequireActorResult> {
  const session = await requireTeamSession(cookieTokenOverride);
  if (!session.ok) return session;

  if (!canRoleAccess(session.me.role, area, op)) {
    return { ok: false, status: 403, error: 'Your role cannot access this area' };
  }

  return session;
}

export async function createClientSessionToken(client: {
  clientId: string;
  email: string;
  name: string;
  sessionVersion?: number;
}): Promise<string> {
  return new SignJWT({
    kind: 'client',
    cid: client.clientId,
    email: client.email,
    name: client.name,
    sv: client.sessionVersion ?? 1,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${CLIENT_TTL_SECONDS}s`)
    .sign(getCrmSecretKey());
}

export async function verifyClientSessionToken(token: string): Promise<{
  clientId: string;
  email: string;
  name: string;
  sessionVersion: number;
} | null> {
  try {
    const { payload } = await jwtVerify(token, getCrmSecretKey());
    if (payload.kind !== 'client' || !payload.cid || !payload.email) return null;
    return {
      clientId: String(payload.cid),
      email: String(payload.email),
      name: String(payload.name || payload.email),
      sessionVersion: Number(payload.sv || 1),
    };
  } catch {
    return null;
  }
}

const clientAccessCache = new Map<string, { allowed: boolean; expiresAt: number }>();

export async function requireClientActor(cookieTokenOverride?: string) {
  if (!isCrmEnabled()) {
    return { ok: false as const, status: 404 as const, error: 'Not found' };
  }
  let token = cookieTokenOverride;
  if (token === undefined) {
    const jar = await cookies();
    token = jar.get(CLIENT_COOKIE_NAME)?.value;
  }
  if (!token) return { ok: false as const, status: 401 as const, error: 'Sign in required' };
  const client = await verifyClientSessionToken(token);
  if (!client) return { ok: false as const, status: 401 as const, error: 'Invalid session' };

  const cacheKey = `${client.clientId}:${client.email.toLowerCase()}`;
  const cached = clientAccessCache.get(cacheKey);
  if (!cached || Date.now() >= cached.expiresAt) {
    try {
      const home = await getCrmData().getClientPortalHome(client.clientId, client.email);
      const allowed = Boolean(home && home.client.status !== 'Off');
      clientAccessCache.set(cacheKey, { allowed, expiresAt: Date.now() + 60_000 });
      if (!allowed) {
        return { ok: false as const, status: 401 as const, error: 'Your access was turned off' };
      }
    } catch {
      clientAccessCache.set(cacheKey, { allowed: false, expiresAt: Date.now() + 10_000 });
      return { ok: false as const, status: 401 as const, error: 'Your access was turned off' };
    }
  } else if (!cached.allowed) {
    return { ok: false as const, status: 401 as const, error: 'Your access was turned off' };
  }

  return { ok: true as const, client };
}

export function generatePkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export async function createOAuthStateToken(data: {
  state: string;
  nonce: string;
  verifier: string;
  next: string;
}): Promise<string> {
  return new SignJWT({ ...data, kind: 'oauth' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(getCrmSecretKey());
}

export async function verifyOAuthStateToken(token: string): Promise<{
  state: string;
  nonce: string;
  verifier: string;
  next: string;
} | null> {
  try {
    const { payload } = await jwtVerify(token, getCrmSecretKey());
    if (payload.kind !== 'oauth' || !payload.state || !payload.nonce || !payload.verifier) {
      return null;
    }
    return {
      state: String(payload.state),
      nonce: String(payload.nonce),
      verifier: String(payload.verifier),
      next: String(payload.next || '/crm'),
    };
  } catch {
    return null;
  }
}

const googleJwks = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export async function verifyGoogleIdToken(idToken: string, expectedNonce: string): Promise<{
  email: string;
  name: string;
} | null> {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) return null;
  try {
    const { payload } = await jwtVerify(idToken, googleJwks, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId,
    });
    if (payload.nonce !== expectedNonce) return null;
    if (payload.email_verified !== true || !payload.email) return null;
    return {
      email: String(payload.email).toLowerCase(),
      name: String(payload.name || payload.email),
    };
  } catch {
    return null;
  }
}

export function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}
