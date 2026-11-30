import { createHash, randomBytes } from 'node:crypto';
import type { FastifyReply } from 'fastify';
import { ACCESS_COOKIE, CSRF_COOKIE, REFRESH_COOKIE } from './auth.constants.js';

export type AuthCookieConfig = {
  ACCESS_TOKEN_TTL: string;
  REFRESH_TOKEN_TTL: string;
  COOKIE_DOMAIN: string;
  COOKIE_SECURE: boolean;
  COOKIE_SAME_SITE: 'lax' | 'strict' | 'none';
};

const durationUnits: Record<string, number> = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 60 * 60 * 24,
};

export function durationToSeconds(value: string): number {
  const match = /^(\d+)\s*([smhd])$/i.exec(value.trim());
  if (!match) throw new Error(`Invalid duration: ${value}`);
  return Number(match[1]) * durationUnits[match[2].toLowerCase()];
}

export function createOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function baseCookieOptions(config: AuthCookieConfig) {
  return {
    domain: config.COOKIE_DOMAIN || undefined,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
  };
}

export function setAuthCookies(
  reply: FastifyReply,
  config: AuthCookieConfig,
  tokens: { accessToken: string; refreshToken: string; csrfToken: string }
) {
  const base = baseCookieOptions(config);

  reply.setCookie(ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    httpOnly: true,
    path: '/',
    maxAge: durationToSeconds(config.ACCESS_TOKEN_TTL),
  });

  reply.setCookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    httpOnly: true,
    path: '/auth',
    maxAge: durationToSeconds(config.REFRESH_TOKEN_TTL),
  });

  reply.setCookie(CSRF_COOKIE, tokens.csrfToken, {
    ...base,
    httpOnly: false,
    path: '/',
    maxAge: durationToSeconds(config.REFRESH_TOKEN_TTL),
  });
}

export function setCsrfCookie(reply: FastifyReply, config: AuthCookieConfig, csrfToken: string) {
  reply.setCookie(CSRF_COOKIE, csrfToken, {
    ...baseCookieOptions(config),
    httpOnly: false,
    path: '/',
    maxAge: durationToSeconds(config.REFRESH_TOKEN_TTL),
  });
}

export function clearAuthCookies(reply: FastifyReply, config: AuthCookieConfig) {
  const base = baseCookieOptions(config);

  reply.clearCookie(ACCESS_COOKIE, { ...base, httpOnly: true, path: '/' });
  reply.clearCookie(REFRESH_COOKIE, { ...base, httpOnly: true, path: '/auth' });
  reply.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: '/' });
}
