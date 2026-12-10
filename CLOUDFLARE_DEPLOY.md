# Publishing Al-Noor Sanctuary to Cloudflare Pages

Al-Noor Sanctuary ships ready for **Cloudflare Pages** with Edge **Pages Functions** (`functions/api/[[path]].ts`), security headers (`public/_headers`), SEO configuration (`public/robots.txt`, `index.html` JSON-LD), and `wrangler.jsonc`.

## 1. Build Locally
```bash
npm install
npm run build
```
Vite outputs the static bundle plus assets into `dist/`.

## 2. Configure Secret Environment Variable
In the Cloudflare Dashboard (**Workers & Pages -> al-noor-sanctuary -> Settings -> Environment Variables**), add:
- `GEMINI_API_KEY` (encrypted secret)

## 3. Deploy with Wrangler CLI or Git Integration
- **GitHub / GitLab**: Connect your repository in Cloudflare Pages with Build Command `npm run build` and Build Output Directory `dist`.
- **Direct CLI Deploy**:
  ```bash
  npx wrangler pages deploy dist
  ```

All `/api/din/*`, `/api/tts/pronounce`, `/api/quran/*`, and `/api/audio/*` endpoints run automatically through `functions/api/[[path]].ts` on Cloudflare's Edge network.
