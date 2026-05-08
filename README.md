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

3) Start API and web in separate terminals:

```bash
npm run dev --workspace api
npm run dev --workspace web
```

Web runs on `http://127.0.0.1:5173`, API on `http://127.0.0.1:3001`.

## Configure podcast links and colors

- Update platform IDs/links in `web/src/site.config.ts`
- Update theme tokens in `web/src/index.css`

## API endpoints

- `GET /health`
- `GET /youtube/recent`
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
