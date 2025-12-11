This project has been adapted for Vercel serverless functions.

Required environment variables (set in Vercel dashboard):
- `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_PORT` (optional)
- `DB_SSL` = "true" or "false" (optional)
- `JWT_SECRET`
- For uploads to S3 (optional): `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`

Notes:
- API functions live under `/api/*` and replace the previous Express server.
- File uploads will be sent to S3 if configured; otherwise they are written to `/tmp` (ephemeral).
- The root `package.json` contains dependencies used by serverless functions; Vercel will run `cd front && npm run build` during build.

To develop locally with Vercel CLI:
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel dev`
