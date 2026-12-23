# Deploy VI Studio Solar EPC (`VI-Solar-Mgmt`)

## Cloudflare Workers (Recommended — Primary)
This repository ships with `wrangler.jsonc` and `worker.js` to serve both the built React SPA (`client/dist`) and the `/api/*` REST API under Cloudflare Workers (`vi-solar-mgmt`).

1. Build the frontend:
   ```bash
   npm run build:client
   ```
2. Authenticate Wrangler (once per machine):
   ```bash
   npx wrangler login
   ```
3. Deploy:
   ```bash
   npm run deploy
   ```

Optional Cloudflare KV persistence:
- Create a KV namespace (`npx wrangler kv namespace create SOLAR_STORE`) and bind it in `wrangler.jsonc` as `SOLAR_STORE`. Without KV, `worker.js` automatically runs with in-memory demo data.

## Optional: Render (Node + Express + MongoDB)
If deploying the traditional Express + MongoDB server (`server/`), connect the repo to Render (it detects `render.yaml`) and configure `JWT_SECRET`, `MONGO_URI`, and SMTP variables.
