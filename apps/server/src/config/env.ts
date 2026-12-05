import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import type { FastifyInstance } from 'fastify';


const schema = {
  type: 'object',
  required: [
    'DATABASE_URL', 
    'PORT', 
    'JWT_SECRET',
    'GROQ_API_KEY',
    "SUPABASE_URL",
    "SUPABASE_KEY",
    "SUPABASE_BUCKET",
    "REDIS_URL",
    "GOOGLE_CLIENT_ID"
  ],
  properties: {
    NODE_ENV: { type: 'string', default: 'development' },
    PORT: { type: 'number', default: 3000 },
    DATABASE_URL: { type: 'string' },
    JWT_SECRET: { type: 'string', minLength: 1 },
    ACCESS_TOKEN_TTL: { type: 'string', default: '15m' },
    REFRESH_TOKEN_TTL: { type: 'string', default: '7d' },
    CORS_ORIGINS: {
      type: 'string',
      default: 'http://localhost:5173,http://127.0.0.1:5173',
    },
    COOKIE_DOMAIN: { type: 'string', default: '' },
    COOKIE_SECURE: { type: 'boolean', default: false },
    COOKIE_SAME_SITE: { type: 'string', enum: ['lax', 'strict', 'none'], default: 'lax' },
    SUPABASE_URL: {type: 'string', minLength: 1},
    SUPABASE_KEY: {type: 'string', minLength: 1},
    SUPABASE_BUCKET: {type: 'string', minLength: 1},
    REDIS_URL: {type: 'string', minLength: 1},
    GROQ_API_KEY: {type: 'string', minLength:1},
    GOOGLE_CLIENT_ID: {type: 'string', minLength:1}
  },
};

declare module 'fastify' {
  interface FastifyInstance {
    config: {
      NODE_ENV: string;
      PORT: number;
      DATABASE_URL: string;
      JWT_SECRET: string;
      ACCESS_TOKEN_TTL: string;
      REFRESH_TOKEN_TTL: string;
      CORS_ORIGINS: string;
      COOKIE_DOMAIN: string;
      COOKIE_SECURE: boolean;
      COOKIE_SAME_SITE: 'lax' | 'strict' | 'none';
      GROQ_API_KEY: string
      SUPABASE_URL: string;
      SUPABASE_KEY: string;
      SUPABASE_BUCKET:string;
      REDIS_URL: string;
      GOOGLE_CLIENT_ID: string
    };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, { schema, dotenv: true });
}, {name:'env'});
