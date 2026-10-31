import { buildApp } from './app.js';

const app = buildApp();

const start = async () => {
  try {
    await app.ready(); // ensures @fastify/env resolves before reading config
    await app.listen({ port: app.config.PORT, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
