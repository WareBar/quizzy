import { createHash } from 'node:crypto';
import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';

export interface AppCache {
  key(namespace: string, id: string | number, stamp: number): string;
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  getStamp(namespace: string, id: string | number): Promise<number>;
  bumpStamp(namespace: string, id: string | number): Promise<void>;
}

declare module 'fastify' {
  interface FastifyInstance {
    cache: AppCache;
  }
}

const PREFIX = 'cache:';
const STAMP_TTL = 60 * 60 * 24; // stamps live 24h (longer than any payload)
export const PAYLOAD_TTL = 300; // default payload lifetime: 5 minutes


/**
 * Turns any value (usually a filters/query object) into a short, stable
 * fingerprint. Object keys are sorted first, so { a: 1, b: 2 } and
 * { b: 2, a: 1 } give the same hash. Used to build cache keys for lists.
 */
export function stableHash(value: unknown): string {
  // Recursively rebuilds the value with object keys in alphabetical order.
  // Arrays keep their order; primitives are returned as they are.
  const normalize = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(normalize);
    if (input !== null && typeof input === 'object') {
      const source = input as Record<string, unknown>;
      return Object.fromEntries(
        Object.keys(source).sort().map((key) => [key, normalize(source[key])]),
      );
    }
    return input;
  };

  return createHash('sha1')
    .update(JSON.stringify(normalize(value)))
    .digest('hex')
    .slice(0, 16);
}

/**
 * Versioned cache with fail-open invalidation.
 *
 * Every write bumps a per-scope stamp, which makes all payload keys carrying
 * the old stamp unreachable; they then expire via their own TTL instead of
 * being enumerated and deleted. The danger is a Redis blip during a bump: the
 * DB write has already committed, but the unchanged stamp would keep serving
 * pre-write payloads for up to PAYLOAD_TTL seconds. To close that window we
 * mark the affected key prefix dirty in-process for exactly PAYLOAD_TTL, so
 * reads skip both get and set for it until every possibly-stale payload is
 * gone. A later successful bump clears the mark because its INCR supersedes
 * the lost one. The map is deliberately process-local: this deployment runs a
 * single server instance.
 */
export default fp(async (fastify: FastifyInstance) => {
  const redis = fastify.redis;

  const dirtyUntil = new Map<string, number>();

  const dirtyPrefix = (namespace: string, id: string | number) =>
    `${PREFIX}${namespace}:${id}:`;

  /**
   * Returns true if this key belongs to a scope whose invalidation failed
   * and whose possibly-stale payloads may still be alive in Redis.
   * Also cleans up marks that have expired (lazy cleanup, no timers needed).
   */
  const isDirty = (key: string) => {
    const now = Date.now();
    for (const [prefix, expiresAt] of dirtyUntil) {
      if (expiresAt <= now) {
        dirtyUntil.delete(prefix);
        continue;
      }
      if (key.startsWith(prefix)) return true;
    }
    return false;
  };

    /** Builds the Redis key that stores the version counter for one scope. */
  const stampKey = (namespace: string, id: string | number) =>
    `${PREFIX}${namespace}:${id}:stamp`;

  /**
   * Runs a Redis operation and never throws. On any error it logs a warning
   * and returns the fallback instead, so a Redis outage degrades into
   * "cache misses" rather than failing the request (fail-open).
   */
  const withFallback = async <T>(
    fallback: T,
    operation: () => Promise<T>,
  ): Promise<T> => {
    try {
      return await operation();
    } catch (err) {
      fastify.log.warn({ err }, 'cache-error');
      return fallback;
    }
  };

  const getStampValue = async (namespace: string, id: string | number) => {
    const key = stampKey(namespace, id);
    const raw = await redis.get(key);
    if (raw !== null) return Number(raw);

    const seed = String(Date.now());
    const seeded = await redis.set(key, seed, 'EX', STAMP_TTL, 'NX');
    if (seeded === 'OK') return Number(seed);

    return Number((await redis.get(key)) ?? seed);
  };

  const cache: AppCache = {
    /**
     * Builds a payload key: "cache:<namespace>:<id>:<stamp>".
     * Because the stamp is part of the key, bumping the stamp makes every
     * older key unreachable.
     */
    key: (namespace, id, stamp) => `${PREFIX}${namespace}:${id}:${stamp}`,

    /**
     * Reads a cached value. Returns null on a miss, on a Redis error, or when
     * the key's scope is marked dirty (a failed invalidation): in all three
     * cases the caller should load from the database.
     */
    get: async <T>(key: string) => {
      if (isDirty(key)) return null;
      return withFallback<T | null>(null, async () => {
        const raw = await redis.get(key);
        return raw === null ? null : (JSON.parse(raw) as T);
      });
    },

    /**
     * Stores a value as JSON with a TTL. Silently does nothing if Redis fails
     * or the scope is dirty (so we don't cache data during the unsafe window).
     * Keep ttlSeconds <= PAYLOAD_TTL, or the dirty window may be too short.
     */
    set: async <T>(key: string, value: T, ttlSeconds: number) => {
      if (isDirty(key)) return;
      await withFallback<void>(undefined, async () => {
        await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      });
    },

    /**
     * Returns the current version for a scope (seeding it if needed).
     * Falls back to 0 if Redis is unavailable.
     */
    getStamp: (namespace, id) =>
      withFallback(0, () => getStampValue(namespace, id)),


    /**
     * Invalidates a scope: increments its stamp so all existing payloads
     * become unreachable (and later expire by TTL). Call this AFTER the DB
     * write commits.
     * - On success: also clears any dirty mark, since this INCR supersedes
     *   whichever earlier bump was lost.
     * - On failure: the stamp didn't change, so old payloads are still
     *   readable. We mark the scope dirty for PAYLOAD_TTL seconds so reads
     *   skip the cache until every old payload has expired.
     */
    bumpStamp: async (namespace, id) => {
      const prefix = dirtyPrefix(namespace, id);
      try {
        await getStampValue(namespace, id); // make sure it exists before INCR
        const key = stampKey(namespace, id);
        await redis.incr(key); // the actual invalidation
        await redis.expire(key, STAMP_TTL); // refresh the stamp's lifetime
        dirtyUntil.delete(prefix); // bump succeeded: not dirty anymore
      } catch (err) {
        fastify.log.warn({ err }, 'cache-bump-failed');
        dirtyUntil.set(prefix, Date.now() + PAYLOAD_TTL * 1000);
      }
    },
  };

  fastify.decorate('cache', cache);
}, { name: 'cache', dependencies: ['redis'] });
