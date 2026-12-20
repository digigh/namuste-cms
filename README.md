# Namuste CMS

Headless blog CMS for [namuste.com](https://namuste.com), built on [Payload](https://payloadcms.com). This is a standalone service — it does not share a database, container, or domain with any other project on the server it's deployed to.

- **Admin panel:** `https://namuste-cms.connectomni.in/admin`
- **Public API:** `https://namuste-cms.connectomni.in/api/*` (read-only for posts/tags, plus a public "submit a comment" endpoint)
- **Consumed by:** the `namuste-site` repo's `/blog` and `/blog/[slug]` pages, via server-side fetches to the public API.

## Content model

- **Posts** — title, slug (auto-generated from title), excerpt, cover image, tags, rich-text body, draft/publish workflow (Payload's native versions/drafts). Only `published` posts are visible through the public API.
- **Tags** — simple name + slug.
- **Comments** — name, email (never exposed publicly), body, `approved` checkbox. Anyone can submit a comment; it always lands with `approved: false` regardless of what the client sends. Only approved comments are visible through the public API. Approve/reject from the admin panel.
- **Media** — images and video uploads, used for post cover images and inline content.

## "Generate draft with AI"

The Posts admin screen has a "Generate draft with AI" box above the body editor. Give it a topic (and optionally a tone), and it calls OpenAI to draft a title, excerpt and body into the editor — review and edit before publishing, same as any other draft. Requires `OPENAI_API_KEY` to be set (see below); without it, the button shows a clear error instead of failing silently.

## Local development

```bash
cp .env.example .env    # then fill in PAYLOAD_SECRET, OPENAI_API_KEY, etc.
docker compose up -d    # starts a local Postgres only
npm install
npm run dev
```

Open `http://localhost:3100` (or whatever port you run it on) and follow the on-screen prompt to create your first admin user.

If you already have Postgres running locally (as this machine does, via Homebrew), you can skip `docker compose up` and just point `DATABASE_URL` at that instead.

## Production deployment (AWS, isolated from other projects on the box)

This project is deployed independently of anything else on the server: its own Docker containers, its own named Postgres volume, its own internal Docker network, and its own reverse-proxied subdomain. Nothing here touches another project's database, port, or container.

1. **DNS** — point `namuste-cms.connectomni.in` at the server's IP (A record). _(Already done.)_
2. **Clone this repo onto the server**, e.g. into `/srv/namuste-cms`.
3. **Create `.env`** on the server from `.env.example` — set a strong random `PAYLOAD_SECRET`, the real `OPENAI_API_KEY`, confirm `PAYLOAD_PUBLIC_SERVER_URL=https://namuste-cms.connectomni.in`, and set `PREVIEW_SECRET` to the exact same value configured in namuste-site's own env vars (used by the Preview/Live Preview buttons).
4. **Build and start it:**
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```
   This starts two containers on their own `namuste-cms-net` Docker network: the app (bound only to `127.0.0.1:3100`, not exposed directly to the internet) and its own Postgres (not exposed to the host at all — only reachable from the app container).
5. **Run the database migration** (first deploy only, and again after any future schema change — i.e. any new migration file committed):
   ```bash
   docker compose -f docker-compose.prod.yml run --rm migrate
   ```
6. **Reverse proxy** — if the server uses **Caddy** (check `/etc/caddy/conf.d/`), add a file there, e.g. `/etc/caddy/conf.d/namuste-cms.caddy`:
   ```caddyfile
   namuste-cms.connectomni.in {
     encode gzip
     header {
       X-Frame-Options DENY
       X-Content-Type-Options nosniff
       Referrer-Policy same-origin
     }
     reverse_proxy 127.0.0.1:3100
   }
   ```
   then `sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && sudo systemctl reload caddy` — Caddy gets the TLS cert automatically, no certbot needed.

   If the server uses **Nginx** instead, add a server block proxying `namuste-cms.connectomni.in` to `127.0.0.1:3100`, then `sudo certbot --nginx -d namuste-cms.connectomni.in` for TLS.
7. **Visit `https://namuste-cms.connectomni.in/admin`** and create the first admin user.
8. **On `namuste-site`**, set `CMS_URL` and `NEXT_PUBLIC_CMS_URL` to `https://namuste-cms.connectomni.in` in its production environment (Vercel project settings).

### Redeploying after a change

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
# Only if the pulled change included a new migration file under src/migrations/:
docker compose -f docker-compose.prod.yml run --rm migrate
```

### Uploaded media on redeploy

Uploaded files persist in their own named Docker volume (`namuste_cms_media`, mounted at `/app/media`), separate from the Postgres volume — a rebuild/redeploy doesn't lose them. If you later want to serve media from S3/Cloudfront instead (e.g. for a CDN or multi-server setup), swap in `@payloadcms/storage-s3` — ask for this if you want it wired up.
