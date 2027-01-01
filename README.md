# ScavHub

## Run it
1. Create an app at https://discord.com/developers/applications. Under OAuth2, add the redirect
   `http://localhost:3000/api/auth/callback/discord` and copy the client ID and secret.
2. In Discord, enable Developer Mode, right-click your server and copy its ID.
3. `cp .env.example .env` and fill it in. Generate the secret with `openssl rand -base64 32`. Members of the `DISCORD_GUILD_ID` server get in directly; anyone else waits for an admin.
4. `docker compose up -d`
5. `npm install && npm run db:generate && npm run db:migrate && npm run dev`

## Admins
Sign in once, then run `npm run admin -- <your Discord username>`. It updates the database in `DATABASE_URL`.
After that, admins manage other users and admins at `/admin`.

## Add a feature
- Logic and components: `src/features/<name>/`
- Pages: `src/app/(app)/<name>/` (call `requireSession()` in each page and server action)
- Tables: `src/db/schema.ts`, then generate and migrate
- Menu link: `nav` in `src/app/(app)/layout.tsx`

## Note
Server membership is checked at sign-in only. If someone leaves the server, delete their rows in the
`session` table so it is checked again.
