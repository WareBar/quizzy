# Fastify + PostgreSQL + Prisma + TypeScript: Complete Setup Guide

A step-by-step walkthrough from zero to a clean, modular, production-style backend.

> **Note:** This guide has been updated for **Prisma ORM v7**, which changed the client generator, the connection setup, and how `PrismaClient` is instantiated compared to earlier versions. If you’re on Prisma 6 or earlier, see the callouts below for what differs.

---

## 0\. Prerequisites

-   **Node.js** (LTS, v20 or v22)
-   **pnpm** installed globally:
    
    bash
    
    Copy
    
    ```bash
    npm install -g pnpm
    ```
    
-   **PostgreSQL** running locally, or a Docker container, or a hosted instance (Neon, Supabase, Railway, etc.)

**Why pnpm?** It uses a content-addressable store and symlinks instead of copying `node_modules` for every project, so installs are faster and disk usage is much lower. It’s also stricter about phantom dependencies (you can’t accidentally import a package you never declared), which catches bugs earlier than npm/yarn.

---

## 1\. Project Initialization

bash

Copy

```bash
mkdir my-fastify-app && cd my-fastify-apppnpm init
```

This creates a `package.json`. Since Fastify’s ecosystem is ESM-friendly and modern Node fully supports ESM, set:

json

Copy

```json
{  "name": "my-fastify-app",  "type": "module",  "private": true}
```

**Why `"type": "module"`?** It tells Node to treat `.js` files as ES Modules (`import`/`export`) instead of CommonJS (`require`). This matches modern TypeScript output and avoids interop headaches with newer packages that ship ESM-only. Prisma ORM 7 itself now ships as an ES module too, so this is no longer optional if you’re on Prisma 7.

---

## 2\. Install Core Dependencies

bash

Copy

```bash
pnpm add fastify @fastify/env @fastify/autoload @fastify/sensiblepnpm add -D typescript tsx @types/node pino-pretty
```

| Package | Purpose |
| --- | --- |
| `fastify` | The framework itself |
| `@fastify/env` | Validates and loads environment variables via JSON Schema |
| `@fastify/autoload` | Auto-registers all plugins/routes in a folder — the backbone of a modular structure |
| `@fastify/sensible` | Adds useful defaults (`httpErrors`, common utilities) |
| `typescript` | The compiler |
| `tsx` | Runs TypeScript directly in dev (esbuild-based, fast, no separate compile step) |
| `pino-pretty` | Makes Fastify’s built-in `pino` logs human-readable in dev |

**Why `@fastify/autoload` matters for modularity:** Instead of manually writing `app.register(userRoutes)`, `app.register(authRoutes)`, etc. in one giant file, autoload scans a directory tree and registers each subfolder/file as an encapsulated plugin automatically. This is *the* idiomatic Fastify way to keep a codebase modular as it grows.

---

## 3\. TypeScript Configuration

bash

Copy

```bash
pnpm tsc --init
```

Replace the generated `tsconfig.json` with a config tuned for Node + ESM + Fastify:

json

Copy

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": false,
    "sourceMap": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

**Why these choices:**

-   `module`/`moduleResolution: NodeNext` — matches Node’s native ESM resolution rules (including needing `.js` extensions in relative imports, even though your source files are `.ts`). This avoids the classic “works with ts-node but breaks on real Node” trap.
-   `strict: true` — non-negotiable for a Prisma + Fastify stack. Prisma generates precise types for your models, and Fastify’s type system (route generics, decorators) only pays off under strict mode. Without it you lose most of the safety these tools are built to give you.
-   `outDir`/`rootDir` — keeps compiled output cleanly separated from source, which matters once you build a real Docker image.

---

## 4\. Environment Variables

Create `.env`:

env

Copy

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
```

Create `.env.example` (same keys, no real secrets) and commit that instead — never commit `.env`.

Add to `.gitignore`:

text

Copy

```
node_modulesdist.env
```

**Why `@fastify/env` instead of just `dotenv`?** Plain `dotenv` loads variables into `process.env` but gives you no guarantee they exist or have the right shape — a typo’d variable name just silently becomes `undefined` at runtime. `@fastify/env` validates `process.env` against a JSON Schema at boot time and fails fast with a clear error if something’s missing, and it attaches a typed `fastify.config` object you can use everywhere instead of reaching into `process.env` directly.

> ⚠️ **Important (Prisma 7):** `@fastify/env`’s `dotenv: true` loads `.env` for your **running app**, but Prisma’s own CLI (`prisma generate`, `prisma migrate`) reads environment variables through a separate `prisma.config.ts` file (see below). The two are independent — loading one does not load the other.

---

## 5\. Prisma Setup

bash

Copy

```bash
pnpm add -D prismapnpm add @prisma/clientpnpm prisma init
```

This creates `prisma/schema.prisma` and a `.env` (merge it with the one you already have — keep `DATABASE_URL`).

### Prisma 7 generator changes

Prisma 7 replaced the old Rust-based `prisma-client-js` generator with a Rust-free `prisma-client` generator, and now **requires an explicit `output` path** — the client is no longer generated into `node_modules`. Edit `prisma/schema.prisma`:

prisma

Copy

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Notice `url = env("DATABASE_URL")` is **gone** from the `datasource` block — in Prisma 7 the connection URL moved to a project-root config file instead.

Add `prisma.config.ts` at the project root (same level as `package.json`):

ts

Copy

```ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

Prisma 7 also requires you to install a driver adapter explicitly rather than relying on an embedded driver:

bash

Copy

```bash
pnpm add @prisma/adapter-pg pg
```

Run the first migration:

bash

Copy

```bash
pnpm prisma migrate dev --name init
```

**What this does and why:** `migrate dev` compares your schema to the database, generates a SQL migration file under `prisma/migrations/`, applies it, and regenerates the Prisma Client (the typed query builder your code imports) into your custom `output` path. Keeping migrations as versioned SQL files — rather than letting an ORM silently sync schemas — means your database changes are reviewable, reversible, and reproducible across environments, which matters a lot once you’re not the only developer touching the DB.

> **Note:** Prisma 7 removed the automatic post-install hook that used to run `prisma generate` for you. You must run it explicitly after every schema change — `pnpm prisma generate` (or `pnpm prisma:generate` per the scripts below).

---

## 6\. Modular Folder Structure

This is the structure most Fastify teams converge on, built around `@fastify/autoload`:

text

Copy

```
my-fastify-app/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── generated/
│   │   └── prisma/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   └── env.ts
│   ├── plugins/
│   │   └── prisma.ts
│   └── modules/
│       ├── health/
│       │   └── health.route.ts
│       └── users/
│           ├── user.route.ts
│           ├── user.controller.ts
│           ├── user.service.ts
│           └── user.schema.ts
├── .env
├── .env.example
├── .gitignore
├── prisma.config.ts
├── tsconfig.json
└── package.json
```

Add `src/generated/` to `.gitignore` — it’s build output, regenerated on every `prisma generate`.

**Why split `plugins/` from `modules/`?** They answer different questions. `plugins/` holds things every part of the app might need — a database connection, auth decoration, logging — registered once at the root scope. `modules/` holds *features* (users, orders, auth) that are self-contained: routes, business logic, and validation schemas for one domain, registered as encapsulated children. This mirrors Fastify’s own encapsulation model — a plugin’s decorators are private to itself and its children unless explicitly broken out with `fastify-plugin` — so a bug in the `users` module can’t accidentally leak state into `orders`.

**Why separate `route → controller → service`?** Routes should only know about HTTP (schema, status codes). Controllers translate HTTP into a business-logic call. Services contain the actual logic and are the only layer that talks to Prisma. This means you can unit-test `user.service.ts` without spinning up an HTTP server, and swapping Prisma for something else later only touches one file.

---

### 6.1 `src/config/env.ts`

ts

Copy

```ts
import fp from "fastify-plugin";
import fastifyEnv from "@fastify/env";
import type { FastifyInstance } from "fastify";

const schema = {
  type: "object",
  required: ["DATABASE_URL", "PORT"],
  properties: {
    NODE_ENV: {
      type: "string",
      default: "development",
    },
    PORT: {
      type: "number",
      default: 3000,
    },
    DATABASE_URL: {
      type: "string",
    },
  },
};

declare module "fastify" {
  interface FastifyInstance {
    config: {
      NODE_ENV: string;
      PORT: number;
      DATABASE_URL: string;
    };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyEnv, {
    schema,
    dotenv: true,
  });
});
```

**Why `fastify-plugin` (`fp`) here?** By default, every plugin Fastify registers gets its own encapsulation context — decorators added inside are invisible outside it. `fastify-plugin` explicitly opts a plugin *out* of that isolation, which is exactly what you want for something like config or a DB connection that the entire app needs to see. The `declare module 'fastify'` block is TypeScript’s declaration merging — it teaches the compiler that `fastify.config` exists and what shape it has, so you get autocomplete and type errors instead of `any`.

---

### 6.2 `src/plugins/prisma.ts`

ts

Copy

```ts
import fp from "fastify-plugin";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import type { FastifyInstance } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export default fp(async (fastify: FastifyInstance) => {
  const adapter = new PrismaPg({
    connectionString: fastify.config.DATABASE_URL,
  });

  const prisma = new PrismaClient({
    adapter,
  });

  fastify.decorate("prisma", prisma);

  fastify.addHook("onClose", async (instance) => {
    await instance.prisma.$disconnect();
  });
});
```

**Why decorate instead of just `import prisma from './client.js'` everywhere?** You *could* export a singleton client and import it directly — it would work. But decorating `fastify` instead gives you: (1) automatic cleanup via `onClose`, so connections close gracefully when the server shuts down, (2) easy mocking in tests (you can inject a fake `prisma` into a test instance of the app instead of it being a hard-wired import), and (3) it keeps every dependency your app needs visible on one object (`fastify`), which is the idiomatic Fastify pattern.

> **Two Prisma 7 changes baked into the code above, both worth understanding:**
> 
> 1.  **Import path.** `PrismaClient` is imported from `../generated/prisma/client.js` — your custom `output` path from `schema.prisma` — not from `@prisma/client`. Prisma 7 no longer generates into `node_modules`, so the old import breaks silently until you update it.
> 2.  **`fastify.config.DATABASE_URL`, not `process.env.DATABASE_URL`.** Prisma 7 requires you to pass a driver adapter with an explicit `connectionString`, and it’s tempting to reach for `process.env.DATABASE_URL` directly. But `process.env` is populated by dotenv/`@fastify/env` asynchronously — reading it in the wrong place, or relying on a `prisma.config.ts`’s `dotenv/config` import (which only affects the Prisma **CLI**, not your running server), can leave it `undefined` at the moment the adapter is constructed. An `undefined` connection string makes `pg` throw `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string` — a confusing error that doesn’t obviously point back to a missing env var. Reading from `fastify.config` instead is safe because `@fastify/env` guarantees it’s validated and populated by the time `envPlugin` resolves, and `prismaPlugin` is registered after it in `app.ts`.

---

### 6.3 `src/modules/users/user.schema.ts`

ts

Copy

```ts
import { Type, Static } from "@sinclair/typebox";

export const CreateUserBody = Type.Object({
  email: Type.String({
    format: "email",
  }),

  name: Type.Optional(Type.String()),
});

export type CreateUserBody = Static<typeof CreateUserBody>;

export const UserResponse = Type.Object({
  id: Type.String(),
  email: Type.String(),
  name: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
});
```

Install TypeBox: `pnpm add @sinclair/typebox`

**Why TypeBox instead of hand-written TS interfaces?** TypeBox defines the schema *once*, at runtime, as a JSON Schema object — and derives the TypeScript type from it with `Static<>`. Fastify uses that same JSON Schema object to validate incoming requests and pre-compile fast response serializers. So you get runtime validation and compile-time types from a single source of truth, instead of maintaining a JSON Schema and a TS interface separately and having them drift apart.

---

### 6.4 `src/modules/users/user.service.ts`

ts

Copy

```ts
import type { PrismaClient } from "../../generated/prisma/client.js";
import type { CreateUserBody } from "./user.schema.js";

export class UserService {
  constructor(private prisma: PrismaClient) {}

  create(data: CreateUserBody) {
    return this.prisma.user.create({
      data,
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  list() {
    return this.prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}
```

Note the `.js` extension on a `.ts` import — required by `NodeNext` module resolution, since Node resolves imports at runtime after compilation, when the file really is `.js`. As with `plugins/prisma.ts`, `PrismaClient` is typed from the generated `output` path, not `@prisma/client`.

---

### 6.5 `src/modules/users/user.controller.ts`

ts

Copy

```ts
import type { FastifyRequest, FastifyReply } from "fastify";
import { UserService } from "./user.service.js";
import type { CreateUserBody } from "./user.schema.js";

export class UserController {
  constructor(private userService: UserService) {}

  create = async (
    request: FastifyRequest<{ Body: CreateUserBody }>,
    reply: FastifyReply
  ) => {
    const user = await this.userService.create(request.body);

    return reply.code(201).send(user);
  };

  list = async () => {
    return this.userService.list();
  };
}
```

---

### 6.6 `src/modules/users/user.route.ts`

ts

Copy

```ts
import type { FastifyPluginAsync } from "fastify";
import { Type } from "@sinclair/typebox";

import { UserController } from "./user.controller.js";
import { UserService } from "./user.service.js";
import {
  CreateUserBody,
  UserResponse,
} from "./user.schema.js";

const userRoutes: FastifyPluginAsync = async (fastify) => {
  const service = new UserService(fastify.prisma);
  const controller = new UserController(service);

  fastify.post(
    "/users",
    {
      schema: {
        body: CreateUserBody,
        response: {
          201: UserResponse,
        },
      },
    },
    controller.create
  );

  fastify.get(
    "/users",
    {
      schema: {
        response: {
          200: Type.Array(UserResponse),
        },
      },
    },
    controller.list
  );
};

export default userRoutes;
```

**Why is this a “plain” plugin, not wrapped in `fp()`?** Unlike `config` or `prisma`, route modules generally *should* stay encapsulated — you don’t want a `users` module’s internal decorators bleeding into `orders`. Autoload takes care of registering this file for you; you never call `fastify.register(userRoutes)` by hand.

> ⚠️ **Watch out for double-prefixing.** `@fastify/autoload`’s `dirNameRoutePrefix` option defaults to `true`, meaning routes are automatically prefixed with the name of their containing folder. Since this file already defines its paths as `/users`, and it lives in `modules/users/`, autoload will *also* prefix it with `/users` — landing the real, final route at `/users/users`, not `/users`. See §6.7 for the fix.

---

### 6.7 `src/app.ts` — Wiring It Together

ts

Copy

```ts
import Fastify from "fastify";
import autoload from "@fastify/autoload";
import sensible from "@fastify/sensible";
import { fileURLToPath } from "node:url";
import path from "node:path";

import envPlugin from "./config/env.js";
import prismaPlugin from "./plugins/prisma.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function buildApp() {
  const fastify = Fastify({
    logger: {
      transport:
        process.env.NODE_ENV === "development"
          ? {
              target: "pino-pretty",
            }
          : undefined,
    },
  });

  fastify.register(envPlugin);
  fastify.register(sensible);
  fastify.register(prismaPlugin);

  // Autoload every plugin in plugins/
  // (already handled above manually for clarity —
  // in larger apps, you'd autoload this whole folder instead)

  // Autoload every module in modules/ as routes,
  // each in its own encapsulated context
  fastify.register(autoload, {
    dir: path.join(__dirname, "modules"),
    dirNameRoutePrefix: false,
    // Route files already define their own full paths.
    matchFilter: (filePath) =>
      filePath.endsWith(".route.ts") ||
      filePath.endsWith(".route.js"),
  });

  return fastify;
}
```

**Why split `app.ts` from `server.ts`?** `buildApp()` returns a fully configured Fastify instance but never calls `.listen()`. This is the single most useful pattern for testability: your integration tests can `import { buildApp }`, call `app.inject({ method: 'GET', url: '/users' })` to simulate an HTTP request in-process (no real port, no real network), and tear it down — all without ever binding a socket. Only the real entry point (`server.ts`) actually starts listening.

**Why `dirNameRoutePrefix: false`?** With the default (`true`), autoload prepends each route file’s containing folder name to its routes — so a file at `modules/users/user.route.ts` defining `fastify.get('/users', ...)` would actually be served at `/users/users`. Setting this to `false` disables the automatic folder-based prefix, so the paths you write inside each `*.route.ts` file (`/users`, `/health`, etc.) are exactly what gets registered. The alternative fix is to leave `dirNameRoutePrefix` on its default and instead write routes as `/` inside each file (e.g. `fastify.get('/', ...)`) — pick one convention and stay consistent across modules.

---

### 6.8 `src/server.ts`

ts

Copy

```ts
import { buildApp } from "./app.js";

const app = buildApp();

const start = async () => {
  try {
    // Ensures @fastify/env resolves before reading config
    await app.ready();

    await app.listen({
      port: app.config.PORT,
      host: "0.0.0.0",
    });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
```

**Why `host: '0.0.0.0'`?** By default Fastify binds only to `localhost`. That’s fine running directly on your machine, but inside Docker or most cloud environments the container’s loopback interface isn’t reachable from outside — binding to `0.0.0.0` accepts connections on all network interfaces, which you need for containerized deployments. Note this doesn’t stop you from testing locally with `127.0.0.1:3000` or `localhost:3000` — `0.0.0.0` just means “also accept those,” not “only accept external.”

---

### 6.9 `src/modules/health/health.route.ts`

A minimal module to confirm everything boots:

ts

Copy

```ts
import type { FastifyPluginAsync } from "fastify";

const healthRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get("/health", async () => {
    return {
      status: "ok",
      uptime: process.uptime(),
    };
  });
};

export default healthRoute;
```

---

## 7\. package.json Scripts

json

Copy

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "prisma:migrate": "prisma migrate dev",
    "prisma:generate": "prisma generate",
    "prisma:studio": "prisma studio"
  }
}
```

**Why `tsx watch` for dev instead of `nodemon` + `ts-node`?** `tsx` uses esbuild under the hood, which transpiles TypeScript orders of magnitude faster than the standard TS compiler (it doesn’t type-check on every run — it just strips types and runs). Combined with `watch`, you get near-instant restarts on file changes. Type errors still get caught by your editor and by `pnpm build`/CI, so you’re not losing safety — just moving the (slow) type-check out of your inner dev loop.

---

## 8\. Running It

bash

Copy

```bash
pnpm prisma:generate     # generates the typed Prisma Client into src/generated/prismapnpm dev                 # starts the dev server with hot reload
```

Then:

bash

Copy

```bash
curl http://localhost:3000/healthcurl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"email":"a@b.com","name":"Ada"}'curl http://localhost:3000/users
```

---

## 9\. Recap: Why This Structure Scales

-   **Encapsulation by default** — each module is isolated unless you deliberately break out with `fastify-plugin`, so bugs in one feature can’t silently corrupt another.
-   **Autoload removes boilerplate** — adding a new feature means adding a new folder under `modules/`, not editing a central “router” file that every developer on the team has to touch (a classic source of merge conflicts).
-   **Schema-driven validation** — TypeBox schemas double as runtime validation and static types, so your API contract can’t drift from your code.
-   **Layered logic (route → controller → service)** — keeps HTTP concerns, orchestration, and business/data logic testable in isolation.
-   **`app.ts`/`server.ts` split** — makes the entire application testable via `fastify.inject()` without a real network layer.

From here, natural next steps are: adding `@fastify/jwt` or `@fastify/cookie` for auth as its own module, adding a `plugins/error-handler.ts` for centralized error formatting, and adding `vitest` or `tap` for testing against `buildApp()`.

---

## 10\. Troubleshooting — Issues You’ll Likely Hit

### “`@prisma/client did not initialize yet. Please run "prisma generate" and try to import it again.`”

**Cause:** On Prisma 7, the Client is no longer generated into `node_modules` — it requires a custom `output` path in `schema.prisma`, and the post-install hook that used to auto-run `prisma generate` was removed. If you skip `pnpm prisma:generate` after cloning, installing, or changing your schema, whatever’s importing `PrismaClient` hits an unbuilt stub and throws this error.

**Fix:** Run `pnpm prisma:generate`, then restart `pnpm dev`. Make this a habit after every schema change — it’s no longer automatic.

### Routes return 404 even though they’re clearly defined (e.g. `GET /users` fails, but `GET /users/users` works)

**Cause:** `@fastify/autoload`’s `dirNameRoutePrefix` defaults to `true`, so routes get automatically prefixed with their containing folder’s name. If your route files also define full paths (`/users`, `/health`), the prefixes stack.

**Fix:** Set `dirNameRoutePrefix: false` in the `autoload` registration in `app.ts` (see §6.7), or strip the leading path segment from each route file so it registers at `/` instead.

### `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`

**Cause:** The `pg` driver throws this specific error when the connection string it receives is `undefined` or malformed — most often because `process.env.DATABASE_URL` wasn’t populated yet at the moment the `PrismaPg` adapter was constructed. A `prisma.config.ts` with `dotenv/config` only affects the Prisma **CLI** (`generate`/`migrate`), not your running app — it’s easy to assume it covers both and have `process.env` come up empty at runtime.

**Fix:** Read the connection string from `fastify.config.DATABASE_URL` (populated and validated by `@fastify/env`) instead of `process.env.DATABASE_URL` directly inside `plugins/prisma.ts` — see §6.2. If `fastify.config.DATABASE_URL` also prints as expected but the error persists, check for unencoded special characters (`@`, `#`, `%`, etc.) in the password portion of the connection string, which can break URL parsing.
