# SentinelAI Browser Shield (demo)

Vite React frontend, Express API on port 8787, Manifest V3 Chrome extension.

## Quick start

```bash
cd sentinelai
npm install
npm run dev
```

In another shell:

```bash
cd sentinelai
npm run build:extension
```

Load unpacked extension from folder `extension/dist`.

Demo login (override with env vars DEMO_EMAIL and DEMO_PASSWORD):

- Email: demo@example.com
- Password: demo-password-change-me

Open http://localhost:5173/login then http://localhost:5173/extension/link to mint an extension token.

## Architecture

- Web auth uses HTTP-only cookies via `/api/auth/*` proxied from Vite as `/api`.
- Extension uses `POST /api/auth/extension-token` with the site session, then stores a Bearer token for `GET /api/agent/policy` and `POST /api/agent/events`.
- Paste monitoring sends MIME types only, not clipboard text.

See `.env.example` for server environment variables.
