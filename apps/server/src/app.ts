import Fastify, { type FastifyError } from 'fastify'
import autoload from '@fastify/autoload';
import sensible from '@fastify/sensible';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import envPlugin from './config/env.js';
import prismaPlugin from './plugins/prisma.js';
import redisPlugin from "./plugins/redis.js"
import cachePlugin from "./plugins/cache.js"
import rateLimitPlugin from "./plugins/rate-limit.js"
import jwtPlugin from './plugins/jwt.js';
import queryBuilderPlugin from './plugins/query-builder.js';
import fileUploadPlugin from './plugins/file-upload.js';
import { validatorCompiler, serializerCompiler, ZodTypeProvider } from "fastify-type-provider-zod";
import cors from '@fastify/cors'
import { AppError } from './errors.js';

import websocket from '@fastify/websocket';
import { SessionHub } from './modules/session/session.hub.js';
import sessionGateway from './modules/session/session.gateway.js';
import questionTimerPlugin from './modules/session/session.timer.js';


const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function buildApp() {
  const fastify = Fastify({
    trustProxy:false,
    logger: {
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname'
        }
      }
    },
  }).withTypeProvider<ZodTypeProvider>();


  fastify.setValidatorCompiler(validatorCompiler)
  fastify.setSerializerCompiler(serializerCompiler)


fastify.setErrorHandler((error: FastifyError | AppError, request, reply) => {
    if (error instanceof AppError) {
        return reply.code(error.statusCode).send({
            code: error.code,
            detail: error.detail,
        })
    }

    // Ajv schema validation errors (TypeBox schemas end up here)
    if (error.validation) {
        return reply.code(400).send({
            code: 'VALIDATION_ERROR',
            detail: error.message,
            issues: error.validation,
        })
    }

    request.log.error(error)
    return reply.code(500).send({
        code: 'INTERNAL_ERROR',
        detail: 'Something went wrong',
    })
})
  fastify.register(cors, {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: [
      'retry-after',
      'x-ratelimit-limit',
      'x-ratelimit-remaining',
      'x-ratelimit-reset',
    ],
  })
  fastify.register(envPlugin);
  fastify.register(redisPlugin)
  fastify.register(cachePlugin)
  fastify.register(rateLimitPlugin)
  fastify.register(sensible);
  fastify.register(prismaPlugin);
  fastify.register(jwtPlugin);
  fastify.register(queryBuilderPlugin);
  fastify.register(fileUploadPlugin);
  // Autoload every plugin in plugins/ (already handled above manually for
  // clarity — in larger apps you'd autoload this whole folder instead)


  fastify.register(websocket)

  const hub = new SessionHub();
  fastify.register(questionTimerPlugin, { hub })
  fastify.register(sessionGateway, { hub })

  // Autoload every module in modules/ as routes, each in its own encapsulated context
  fastify.register(autoload, {
    dir: path.join(__dirname, 'modules'),
    matchFilter: (filePath) => filePath.endsWith('.route.ts') || filePath.endsWith('.route.js'),
  });

  return fastify;
}
