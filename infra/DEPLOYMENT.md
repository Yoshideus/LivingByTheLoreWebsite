# AWS deployment guide

This project uses:
- S3 + CloudFront for the front end
- API Gateway HTTP API + Lambda for backend routes
- DynamoDB for topic suggestions

## 1) Build artifacts

From project root:

```bash
npm install
npm install --workspace web
npm install --workspace api
npm run package:api
npm run build --workspace web
```

## 2) Deploy backend (SAM)

```bash
sam build -t infra/template.yaml
sam deploy --guided
```

Set these parameters when prompted:
- `AppUrl` (example: `https://livingbythelore.com`)
- `DiscordClientId`
- `DiscordClientSecret`
- `DiscordRedirectUri` (must match Discord app settings exactly)
- `SessionSecret` (long random string)
- `YoutubeChannelId`
- `AllowSuggestionUpdate` (`true` for editable one-entry-per-user mode, `false` for strict one-time mode)

## 3) Configure Discord OAuth

In Discord Developer Portal:
- Add callback URI: `https://<api-id>.execute-api.<region>.amazonaws.com/auth/discord/callback`
- Enable OAuth2 and keep scope as `identify`

If you put a custom domain in front of API Gateway later, update redirect URI both in Discord and stack parameters.

## 4) S3 bucket for front end

- Create bucket (private, block public access on)
- Upload web build:

```bash
aws s3 sync web/dist s3://YOUR_BUCKET_NAME --delete
```

## 5) CloudFront distribution

Create distribution with:
- **Origin 1**: S3 bucket (via OAC)
- **Origin 2**: API Gateway URL

Behaviors:
- `/api/*` -> API Gateway origin (forward cookies + query strings)
- `Default (*)` -> S3 origin

Viewer settings:
- Redirect HTTP to HTTPS
- Attach ACM certificate for your domain

Error handling for SPA:
- 403 -> `/index.html` (HTTP 200)
- 404 -> `/index.html` (HTTP 200)

## 6) DNS

- Route 53 alias record to CloudFront distribution

## 7) Production checklist

- Set `COOKIE_SECURE=true`
- Keep `SESSION_SECRET` in Secrets Manager or SSM
- Ensure CORS `AppUrl` matches your final domain
- Confirm Discord widget is enabled in server settings
