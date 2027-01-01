# DearTomorrow
Letters to your future self. React + Vite frontend, Express + MongoDB API in `server/`, email via Resend.

## Run locally (Node 22+)
    cd server && cp .env.example .env   # fill in values
    npm install && npm run dev
    # second terminal, repo root
    npm install && npm run dev

## Design decisions
- Locked content is stripped on the server, not just hidden in the UI.
- Delivery is triggered by an external scheduler, not an in-memory timer.
- Each letter is claimed atomically; Resend idempotency keys guard against quick retries. Up to 5 attempts, 1 hour apart.
- JWT in localStorage keeps cross-domain hosting simple; the trade-off is exposure if the site has an XSS flaw.

## Deploy
1. MongoDB Atlas: create a cluster and database user, allow Render to connect, copy the URI.
2. Render web service: root `server`, build `npm install`, start `npm start`, set the variables in `.env.example`.
3. Vercel: repo root, set `VITE_API_URL=https://YOUR-API.onrender.com/api`. Set `CLIENT_URL` on Render to the Vercel URL (no trailing slash).
4. Scheduler (e.g. cron-job.org), hourly: `POST https://YOUR-API.onrender.com/api/jobs/deliver` with header `Authorization: Bearer CRON_SECRET`.
5. Resend: add an API key. Verify a domain to email anyone besides your own account address.
