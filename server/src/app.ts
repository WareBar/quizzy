import Fastify, { type FastifyError } from 'fastify'
import autoload from '@fastify/autoload';
import sensible from '@fastify/sensible';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import envPlugin from './config/env.js';
import prismaPlugin from './plugins/prisma.js';
import jwtPlugin from './plugins/jwt.js';
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import { AppError } from './errors.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function buildApp() {
  const fastify = Fastify({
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
  }).withTypeProvider<TypeBoxTypeProvider>();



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

  fastify.register(envPlugin);
  fastify.register(sensible);
  fastify.register(prismaPlugin);
  fastify.register(jwtPlugin);
  // Autoload every plugin in plugins/ (already handled above manually for
  // clarity — in larger apps you'd autoload this whole folder instead)

  // Autoload every module in modules/ as routes, each in its own encapsulated context
  fastify.register(autoload, {
    dir: path.join(__dirname, 'modules'),
    matchFilter: (filePath) => filePath.endsWith('.route.ts') || filePath.endsWith('.route.js'),
  });

  return fastify;
}
