const AUTH_KEY = 'easyhesab_auth_v1';
const SESSION_KEY = 'easyhesab_session_v1';
const LEGACY_AUTH_KEY = 'yadaksanj_auth_v1';
const LEGACY_SESSION_KEY = 'yadaksanj_session_v1';

function migrateLegacyAuthKeys(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (localStorage.getItem(AUTH_KEY) === null) {
      const legacyAuth = localStorage.getItem(LEGACY_AUTH_KEY);
      if (legacyAuth !== null) localStorage.setItem(AUTH_KEY, legacyAuth);
    }
    if (localStorage.getItem(SESSION_KEY) === null) {
      const legacySession = localStorage.getItem(LEGACY_SESSION_KEY);
      if (legacySession !== null) localStorage.setItem(SESSION_KEY, legacySession);
    }
  } catch {
    // Ignore storage errors
  }
}

interface StoredAuth {
  username: string;
  salt: string;
  passwordHash: string;
}

export interface LocalSession {
  username: string;
  loggedInAt: string;
}

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(text);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash only if SubtleCrypto is unavailable in non-secure context
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function ensureDefaultAccount(): Promise<StoredAuth> {
  migrateLegacyAuthKeys();
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredAuth;
      if (parsed?.username && parsed?.salt && parsed?.passwordHash) return parsed;
    }
  } catch {
    // Recreate default account if corrupted
  }
  const salt = randomSalt();
  const passwordHash = await sha256Hex(`${salt}:1234`);
  const defaultAuth: StoredAuth = {
    username: 'admin',
    salt,
    passwordHash,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(defaultAuth));
  return defaultAuth;
}

export function getActiveSession(): LocalSession | null {
  migrateLegacyAuthKeys();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    return parsed?.username ? parsed : null;
  } catch {
    return null;
  }
}

export function getCurrentUsername(): string {
  migrateLegacyAuthKeys();
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return 'admin';
    const parsed = JSON.parse(raw) as StoredAuth;
    return parsed?.username || 'admin';
  } catch {
    return 'admin';
  }
}

export async function loginLocal(username: string, password: string): Promise<{ ok: boolean; error?: string; session?: LocalSession }> {
  const account = await ensureDefaultAccount();
  const u = username.trim();
  if (!u || !password) {
    return { ok: false, error: 'لطفاً نام کاربری و رمز عبور را وارد کنید.' };
  }
  const candidateHash = await sha256Hex(`${account.salt}:${password}`);
  if (u !== account.username || candidateHash !== account.passwordHash) {
    return { ok: false, error: 'نام کاربری یا رمز عبور اشتباه است.' };
  }
  const session: LocalSession = {
    username: account.username,
    loggedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function logoutLocal(): void {
  localStorage.removeItem(SESSION_KEY);
}

export async function changeLocalCredentials(
  currentPassword: string,
  newUsername: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: string; username?: string }> {
  const account = await ensureDefaultAccount();
  const currentHash = await sha256Hex(`${account.salt}:${currentPassword}`);
  if (currentHash !== account.passwordHash) {
    return { ok: false, error: 'رمز عبور فعلی صحیح نیست.' };
  }
  const cleanUser = newUsername.trim();
  if (cleanUser.length < 3) {
    return { ok: false, error: 'نام کاربری باید حداقل ۳ کاراکتر باشد.' };
  }
  const finalPass = newPassword ? newPassword : currentPassword;
  if (finalPass.length < 4) {
    return { ok: false, error: 'رمز عبور جدید باید حداقل ۴ کاراکتر باشد.' };
  }
  const salt = randomSalt();
  const passwordHash = await sha256Hex(`${salt}:${finalPass}`);
  const updated: StoredAuth = {
    username: cleanUser,
    salt,
    passwordHash,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ username: cleanUser, loggedInAt: new Date().toISOString() }),
  );
  return { ok: true, username: cleanUser };
}
