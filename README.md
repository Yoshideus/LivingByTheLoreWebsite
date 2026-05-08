# Living By The Lore

Fiction-themed podcast website with:
- React + Vite front end (`web`)
- Lambda/API Gateway backend (`api`)
- Discord OAuth suggestion flow (one suggestion per Discord account in DynamoDB)
- YouTube RSS proxy endpoint for recent uploads

## Project structure

- `web`: Site UI (Spotify, YouTube, Discord, Patreon, topic suggestions page)
- `api`: Lambda handler + local dev server
- `infra`: AWS SAM template for API + DynamoDB

## Local development

1) Install dependencies:

```bash
npm install
npm install --workspace web
npm install --workspace api
```

2) Copy env files:

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

For production deploys, `scripts/deploy.env` is **gitignored**. Either run **`npm run deploy` once** (it creates `scripts/deploy.env` from the example and tells you to edit it), or copy manually:

```bash
cp scripts/deploy.env.example scripts/deploy.env
```

Then edit `scripts/deploy.env` with your static site bucket and CloudFront id before **`npm run deploy`** again.

3) Start API and web in separate terminals:

```bash
npm run dev --workspace api
npm run dev --workspace web
```

Web runs on `http://127.0.0.1:5173`, API on `http://127.0.0.1:3001`.

## Configure podcast links and colors

- Update platform IDs/links in `web/src/site.config.ts`
- Update theme tokens in `web/src/index.css`

## Third-party API credentials (Lambda env)

Used for **Spotify episode list**, **Spotify follower count**, **YouTube subscriber count**, and **Apple catalog ratings** (`GET /metrics/summary`).

### Spotify ([Developer Dashboard](https://developer.spotify.com/dashboard))

1. Create an app (no redirect URI required for server-side **Client credentials**).
2. Copy **Client ID** and **Client Secret** into Lambda (or `api/.env`): `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`.
3. Set **`SPOTIFY_SHOW_ID`** to `0Akln7B6xYS9XB2GQS9Tf6` (or your show id from the Spotify URL).

With that, `GET /spotify/recent-episodes` and show followers on `/metrics/summary` work. **Spotify’s Web API does not expose podcast “star” ratings** the way Apple does; the UI uses Apple for stars/review counts.

### YouTube Data API v3 ([Google Cloud Console](https://console.cloud.google.com/))

1. Enable **YouTube Data API v3**, create an **API key**, restrict it to that API if you like.
2. Set **`YOUTUBE_API_KEY`** on the Lambda. **`YOUTUBE_CHANNEL_ID`** must already be your real channel id (not `PLACEHOLDER`).

### Apple Podcasts

Ratings use Apple’s **iTunes Lookup** API (no key). Set **`APPLE_PODCAST_ITUNES_ID`** to `1508853028` (digits from your Apple Podcasts URL) or pass `?itunesId=` from the front end (already wired from `site.config.ts`). **Review body text** is not in Lookup; paste quotes into `appleFeaturedReviews` in `site.config.ts`.

### Instagram and TikTok

There is **no** supported unauthenticated HTTP API for follower counts from this Lambda. Put numbers in **`manualSocialStats`** in `site.config.ts` when you want them displayed; links live in **`statsPlatformLinks`**.

## API endpoints

- `GET /health`
- `GET /youtube/recent`
- `GET /spotify/recent-episodes`
- `GET /metrics/summary`
- `GET /auth/discord`
- `GET /auth/discord/callback`
- `GET /logout`
- `GET /me`
- `GET /suggestions/me`
- `POST /suggestions`

## Suggestion mode

`ALLOW_SUGGESTION_UPDATE` controls behavior:
- `true`: one record per user, editable (upsert)
- `false`: strict first submission wins; later submissions return 409

## AWS deployment (S3 + CloudFront + API + DynamoDB)

### One-command deploy script

From repo root (after [AWS CLI](https://aws.amazon.com/cli/) + [SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) are configured):

**Recommended:** run `npm run deploy` once: it **creates `scripts/deploy.env`** from the example if missing, then stops so you can fill in `DEPLOY_S3_BUCKET` and `DEPLOY_CLOUDFRONT_ID`. Run **`npm run deploy`** again after saving.

You can still create it manually: `Copy-Item scripts/deploy.env.example scripts/deploy.env` (PowerShell) or copy in Explorer.

```powershell
npm run deploy
```

Keys in `scripts/deploy.env` **replace** the same `DEPLOY_*` process variables for that run (so a stale `$env:DEPLOY_S3_BUCKET` from an old shell session cannot override the file). For a one-off target without editing `deploy.env`, use `scripts/deploy.local.ps1` (see example) or temporarily change the line in `deploy.env`.

```powershell
# Optional: clear a stale bucket from this session before deploy (usually not needed after the script fix):
Remove-Item Env:\DEPLOY_S3_BUCKET -ErrorAction SilentlyContinue
npm run deploy
```

Optional keys: `DEPLOY_VITE_API_BASE`, `SKIP_NPM_INSTALL=1`, `SKIP_SAM_DEPLOY=1`.

**Optional:** `scripts/deploy.local.ps1` (from `scripts/deploy.local.ps1.example`) runs after `deploy.env` and can override `$S3Bucket`, `$CloudFrontDistributionId`, etc.

If the public URL looks unchanged after `aws s3 sync`, you almost always need a **CloudFront invalidation** (`DEPLOY_CLOUDFRONT_ID` in `deploy.env`) or you are opening a **different URL** than the distribution in front of that bucket.

After deploy, scroll to the footer: **Site build:** shows an ISO timestamp baked in at `vite build` time. If it does not change, the browser is not loading the new files from the path you synced.

#### Site still looks the same after deploy?

0. **`DEPLOY_S3_BUCKET` must not be `aws-sam-cli-managed-*`** - that bucket is only for SAM Lambda uploads, not your live site. In **CloudFront → your distribution → Origins**, copy the **S3 bucket name** from the origin domain and set that as `DEPLOY_S3_BUCKET`. The deploy script **errors out** if you use a SAM staging bucket (unless you set `DEPLOY_ALLOW_SAM_STAGING_BUCKET=1` on purpose).

1. Run `npm run deploy` and read the script output: it prints **CloudFront primary origin** vs **`DEPLOY_S3_BUCKET`**. If they do not match, you are syncing the wrong bucket for that distribution.
2. Open the **presigned S3 URL** printed at the end (bypasses CloudFront). If **Site build** there is new but your domain is old, the problem is CloudFront (wrong distribution ID, cache, or you are not opening the distribution URL).
3. Set **`DEPLOY_PUBLIC_URL`** in `deploy.env` to your real homepage so the script reminds you which URL to compare.
4. Hard-refresh or a private window (browser cache).

### 1) Deploy API stack

Build Lambda artifact:

```bash
npm run package:api
```

Deploy with SAM:

```bash
sam build -t infra/template.yaml
sam deploy --guided
```

Required deploy parameters:
- `AppUrl` (e.g. `https://livingbythelore.com`)
- `DiscordClientId`
- `DiscordClientSecret`
- `DiscordRedirectUri` (e.g. `https://<api-id>.execute-api.<region>.amazonaws.com/auth/discord/callback`)
- `SessionSecret`
- `YoutubeChannelId`
- `AllowSuggestionUpdate` (`true` or `false`)

### 2) Deploy front end to S3

```bash
npm run build --workspace web
aws s3 sync web/dist s3://YOUR_SITE_BUCKET --delete
```

### 3) Put CloudFront in front

- Configure CloudFront distribution with S3 origin (OAC recommended)
- Set default root object to `index.html`
- Add SPA fallback (`/index.html`) for 403/404
- Route `/api/*` to API Gateway origin (or host API separately and set `VITE_API_BASE`)
- Attach ACM certificate + Route 53 alias

### 4) Discord OAuth setup

In Discord Developer Portal:
- Add redirect URI exactly matching API callback URL
- Keep `identify` scope enabled

## Environment variables (api)

Defined in `api/.env.example`.

## Notes

- Discord widget requires enabling **Server Widget** in Discord server settings.
- Patreon embeds vary by creator setup; button link always works.
