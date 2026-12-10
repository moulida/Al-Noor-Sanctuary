# Publishing Al-Noor Sanctuary to Cloudflare Workers & Pages

Al-Noor Sanctuary is configured for **Cloudflare Workers with Static Assets** (`wrangler.jsonc` + `src/worker.ts`) so standard `npx wrangler deploy` CI/CD builds deploy cleanly out of the box.

## 1. Build Command
```bash
npm run build
```
Vite outputs the static bundle plus `src/assets`, `_headers`, `favicon.svg`, and `robots.txt` into `dist/`.

## 2. Configure Secret Environment Variable
In the Cloudflare Dashboard (**Workers & Pages -> al-noor-sanctuary -> Settings -> Variables and Secrets**), add:
- `GEMINI_API_KEY` (encrypted secret)

## 3. Deploy Command
- **Cloudflare Git Integration (Recommended / Default)**:
  - Build command: `npm run build` (or `bun run build`)
  - Deploy command: `npx wrangler deploy`
- **Direct CLI Deploy**:
  ```bash
  npm run build && npx wrangler deploy
  ```

All `/api/din/*`, `/api/tts/pronounce`, `/api/quran/*`, `/api/audio/*`, and `/api/health` endpoints run automatically at the Edge via `src/worker.ts`.
