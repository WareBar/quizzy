import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import type { FastifyInstance } from 'fastify';


const schema = {
  type: 'object',
  required: [
    'DATABASE_URL', 
    'PORT', 
    'GROQ_API_KEY',
    "SUPABASE_URL",
    "SUPABASE_KEY",
    "SUPABASE_BUCKET",
    "REDIS_URL"
  ],
  properties: {
    NODE_ENV: { type: 'string', default: 'development' },
    PORT: { type: 'number', default: 3000 },
    DATABASE_URL: { type: 'string' },
    JWT_SECRET: { type: 'string' },
    SUPABASE_URL: {type: 'string', minLength: 1},
    SUPABASE_KEY: {type: 'string', minLength: 1},
    SUPABASE_BUCKET: {type: 'string', minLength: 1},
    REDIS_URL: {type: 'string', minLength: 1},
    GROQ_API_KEY: {type: 'string', minLength:1}
  },
};

declare module 'fastify' {
  interface FastifyInstance {
    config: {
      NODE_ENV: string;
      PORT: number;
      DATABASE_URL: string;
      JWT_SECRET: string;
      GROQ_API_KEY: string
      SUPABASE_URL: string;
      SUPABASE_KEY: string;
      SUPABASE_BUCKET:string;
      REDIS_URL: string;
    };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, { schema, dotenv: true });
}, {name:'env'});
