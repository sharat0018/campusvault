import crypto from 'crypto';
import { SessionPayload, UserRole } from './types';

// Demo secret key for development / testing.
// In production, set SESSION_SECRET environment variable.
const SESSION_SECRET = process.env.SESSION_SECRET || 'campusvault_super_secure_demo_secret_key_2026_salt_9981';
export const SESSION_COOKIE_NAME = 'campusvault_session';
export const MODE_COOKIE_NAME = 'campusvault_mode_override';

/**
 * Base64URL encoding helper
 */
function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

/**
 * Base64URL decoding helper
 */
function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf-8');
}

/**
 * Generates a PBKDF2 password hash with a random or provided salt.
 */
export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
  return { hash, salt };
}

/**
 * Verifies a password against the stored salt and hash.
 */
export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const calculated = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(calculated, 'hex'), Buffer.from(hash, 'hex'));
}

/**
 * Signs a session payload into a compact, tamper-proof JWT token.
 */
export function createSessionToken(
  user: {
    id: string;
    studentId: number;
    email: string;
    name: string;
    role: UserRole;
    recordId: number;
    documentId: number;
    major: string;
  },
  expiresInSeconds: number = 60 * 60 * 12 // 12 hours
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.id,
    studentId: user.studentId,
    email: user.email,
    name: user.name,
    role: user.role,
    recordId: user.recordId,
    documentId: user.documentId,
    major: user.major,
    iat: now,
    exp: now + expiresInSeconds,
  };

  const header = { alg: 'HS256', typ: 'JWT' };
  const headerEncoded = base64UrlEncode(JSON.stringify(header));
  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${headerEncoded}.${payloadEncoded}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${headerEncoded}.${payloadEncoded}.${signature}`;
}

/**
 * Verifies and decodes a session JWT token.
 * Returns the payload if valid and unexpired, or null otherwise.
 */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerEncoded, payloadEncoded, signatureProvided] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(`${headerEncoded}.${payloadEncoded}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    // Constant-time comparison
    if (
      signatureProvided.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(Buffer.from(signatureProvided), Buffer.from(expectedSignature))
    ) {
      return null;
    }

    const payloadText = base64UrlDecode(payloadEncoded);
    const payload: SessionPayload = JSON.parse(payloadText);

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Extracts and verifies the session from cookie header or request.
 */
export function getSessionFromCookieHeader(cookieHeader: string | null | undefined): SessionPayload | null {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';').map((c) => c.trim());
  const sessionCookie = cookies.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!sessionCookie) return null;

  const token = sessionCookie.substring(SESSION_COOKIE_NAME.length + 1);
  return verifySessionToken(token);
}

/**
 * Cookie options helper for Set-Cookie header
 */
export function getSessionCookieHeader(token: string, maxAge: number = 60 * 60 * 12): string {
  const isProd = process.env.NODE_ENV === 'production';
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isProd ? '; Secure' : ''}`;
}

export function getClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}
