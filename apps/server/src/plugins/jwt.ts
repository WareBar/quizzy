import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ACCESS_COOKIE } from '../modules/auth/auth.constants.js';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { id: string; email: string };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(jwt, {
    secret: fastify.config.JWT_SECRET,
    sign: {
      expiresIn: fastify.config.ACCESS_TOKEN_TTL,
    },
  });

  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.cookies[ACCESS_COOKIE];

    if (!token) {
      return reply.code(401).send({
        code: 'UNAUTHORIZED',
        detail: 'Missing access token',
      });
    }

    try {
      request.user = fastify.jwt.verify(token);
    } catch (err) {
      request.log.warn({ err }, 'access token verification failed');
      return reply.code(401).send({
        code: 'UNAUTHORIZED',
        detail: 'Invalid or expired access token',
      });
    }
  });
});
