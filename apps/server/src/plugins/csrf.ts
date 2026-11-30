import fp from 'fastify-plugin';
import { timingSafeEqual } from 'node:crypto';
import { CSRF_COOKIE } from '../modules/auth/auth.constants.js';

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function tokensMatch(cookieToken: string, headerToken: string): boolean {
  const cookieValue = Buffer.from(cookieToken);
  const headerValue = Buffer.from(headerToken);
  if (cookieValue.length !== headerValue.length) return false;
  return timingSafeEqual(cookieValue, headerValue);
}

export default fp(async (fastify) => {
  fastify.addHook('onRequest', async (request, reply) => {
    if (!unsafeMethods.has(request.method)) return;

    const cookieToken = request.cookies[CSRF_COOKIE];
    const headerToken = request.headers['x-csrf-token'];

    if (
      !cookieToken ||
      typeof headerToken !== 'string' ||
      !tokensMatch(cookieToken, headerToken)
    ) {
      return reply.code(403).send({
        code: 'CSRF_INVALID',
        detail: 'Invalid or missing CSRF token',
      });
    }
  });
});
