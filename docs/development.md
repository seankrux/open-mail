# Developing OpenMail

## Getting Started

You need Node 22+ and pnpm 10. The Every App SDK and CLI it builds with are the published packages `@every-app/sdk` and `everyapp`, pinned to one exact version in `package.json`, so a clone of this repository installs and builds on its own: no checkout of the Every App repository beside it.

```bash
pnpm install
cp .dev.vars.example .dev.vars              # optional: AI keys, a real mail transport
pnpm everyapp dev                           # http://openmail.localhost:8787, signed in as a seeded owner
```

## Match GitHub validation

From the repository root, use Node.js 24 and the pnpm version pinned in `package.json` (10.34.5).

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm types:check
pnpm test
pnpm build
pnpm check:deploy
pnpm check:runbook
```

`pnpm check:deploy` validates the production build offline. `pnpm check:runbook` verifies the Gateway setting names used in the runbook. See [Tests and checks](EVERY_APP.md#tests-and-checks) for details.

## Stack

- **Frontend:** React 19, React Router v7, Tailwind CSS with the Every App kit (shadcn on Base UI, lucide, sonner; `docs/UI.md`), Zustand, TipTap
- **Backend:** Hono, Cloudflare Workers, Durable Objects (SQLite), R2, Email Routing
- **AI Agent:** Cloudflare Agents SDK (`AIChatAgent`), AI SDK v6, the Every App gateway's default model (the operator's provider and model), or a pinned OpenRouter or Workers AI, `react-markdown` + `remark-gfm`
- **Auth:** the Every App gateway's signed identity, checked by `everyApp()` on every request

## Architecture

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Browser    │────>│  Hono Worker     │────>│  MailboxDO      │
│  React SPA   │     │  (API + SSR)     │     │  (SQLite + R2)  │
│  Agent Panel │     │                  │     └─────────────────┘
└──────┬───────┘     │  /agents/* ──────┼────>┌─────────────────┐
       │             │                  │     │  EmailAgent DO  │
       │ WebSocket   │                  │     │  (AIChatAgent)  │
       └─────────────┤                  │     │  9 email tools  │
                     │                  │────>│  Gateway model  │
                     └──────────────────┘     └─────────────────┘
```
