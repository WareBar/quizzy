import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import type { FastifyInstance } from 'fastify';


const schema = {
  type: 'object',
  required: ['DATABASE_URL', 'PORT', 'GEMINI_API_KEY', "SUPABASE_URL","SUPABASE_KEY","SUPABASE_BUCKET"],
  properties: {
    NODE_ENV: { type: 'string', default: 'development' },
    PORT: { type: 'number', default: 3000 },
    DATABASE_URL: { type: 'string' },
    JWT_SECRET: { type: 'string' },
    GEMINI_API_KEY: {type: 'string'},
    SUPABASE_URL: {type: 'string', minLength: 1},
    SUPABASE_KEY: {type: 'string', minLength: 1},
    SUPABASE_BUCKET: {type: 'string', minLength: 1},
  },
};

declare module 'fastify' {
  interface FastifyInstance {
    config: {
      NODE_ENV: string;
      PORT: number;
      DATABASE_URL: string;
      JWT_SECRET: string;
      GEMINI_API_KEY: string;
      SUPABASE_URL: string;
      SUPABASE_KEY: string;
      SUPABASE_BUCKET:string;
    };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, { schema, dotenv: true });
});
