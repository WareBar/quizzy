import fp from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';
import { TooManyRequestsError } from '../errors.js';

export default fp(
  async (fastify) => {
    await fastify.register(rateLimit, {
      global: true,                       // every route gets this by default
      max: 300,                           // generous: IPs are shared
      timeWindow: '1 minute',
      redis: fastify.redis,
      nameSpace: 'rl:',                   // separate from cache keys
      keyGenerator: (req) => req.ip,      // default onRequest hook: runs before auth
      allowList: (req) => req.url === '/analytics/weeklyLeaderboards',
      errorResponseBuilder: (_req, ctx) => new TooManyRequestsError(
        'TOO_MANY_REQUESTS',
        `Too many requests, retry in ${ctx.after}`
      )
    });

    fastify.setNotFoundHandler(
      {
        preHandler: fastify.rateLimit({
          max:60,
          timeWindow: "1 minute"
        })
      }, 
      (_req, _rep) => {
        return _rep.code(404).send({
          code:"NOT_FOUND",
          detail: "Route not found"
        })
      }
    )

  },

  

  { name: 'rate-limit', dependencies: ['redis'] },
);