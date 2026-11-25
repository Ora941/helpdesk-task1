# CLAUDE.md

AI-powered support ticket management system (course project). See `project-scope.md`,
`tech-stack.md` and `implementation-plan.md`. Only Phase 1 (project setup) is in scope now:
do not add authentication, ticket CRUD, AI or email features until their phase.

## Structure

```
.
├── compose.yaml            PostgreSQL 18 in Docker (database "helpdesk", port 5432, volume db-data)
├── package.json            npm workspaces root: client + server, shared scripts
├── client/                 React 19 + TypeScript + Vite + Tailwind CSS 4 + React Router
│   └── src/
│       ├── main.tsx        BrowserRouter + App
│       ├── App.tsx         Routes
│       ├── pages/          HomePage: server/database status
│       └── components/     DbCheckPanel: Prisma write/read check
└── server/                 Node.js + Express 5 + TypeScript (run with tsx)
    ├── .env.example        Copy to .env (never commit .env)
    ├── prisma.config.ts    Prisma 7 config, reads DATABASE_URL
    ├── prisma/
    │   ├── schema.prisma   User, Session, Ticket, Message, KnowledgeArticle
    │   └── migrations/     Committed SQL migrations
    └── src/
        ├── index.ts        Starts the HTTP server
        ├── app.ts          Express app and routes (/api/health, /api/db-check)
        ├── env.ts          Validated environment variables
        ├── db.ts           PrismaClient with the pg adapter
        ├── db-check.ts     Writes a synthetic ticket and reads it back
        ├── scripts/        CLI scripts (db-check.ts)
        └── generated/      Generated Prisma client (git-ignored, created by prisma generate)
```

## Commands (run from the repository root)

| Command | What it does |
| --- | --- |
| `npm install` | Install all dependencies (both workspaces) |
| `npm run db` | Start PostgreSQL in Docker and wait until it is healthy |
| `npm run db:migrate` | Apply migrations and regenerate the Prisma client |
| `npm run db:check` | Write a synthetic ticket with Prisma and read it back |
| `npm run dev` | Start the database, server (http://localhost:3000) and client (http://localhost:5173) |
| `npm run db:stop` | Stop the database container (data is kept in the volume) |
| `npm run db:logs` | Follow the database logs |
| `npm run typecheck` | Type-check client and server |
| `npm run build` | Production build of both workspaces |

The client calls the server through the Vite proxy: requests to `/api` go to `http://localhost:3000`.

## Conventions

- TypeScript strict mode everywhere. Server imports use the `.js` extension (NodeNext).
- Environment variables are read only in `server/src/env.ts`.
- Change the database only through `prisma/schema.prisma` + `npm run db:migrate`, never by hand.
- After changing the schema, commit both the schema and the new migration folder.
- Never commit `.env` files or real secrets; update `.env.example` when adding a variable.
