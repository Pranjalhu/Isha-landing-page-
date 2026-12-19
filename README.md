# Isha Photo Studio — Landing Page + Admin Panel

**Next.js 16 · React 19 · TypeScript · Tailwind CSS 4**

A "Neon Insta" landing page that looks like an Instagram profile: gradient avatar ring, blue tick, 3 number boxes, bento photos, gradient buttons, category stories, albums, services and footer. It comes with a mobile-friendly admin panel built in React.

## Admin panel (`/admin`)

- **Live:** visitors online now, last 5 minutes, a 5-minute chart (1 h–24 h), clicks per button and album, and recent clicks. Refreshes every 5 s.
- **Stats:** today, 14-day chart, clicks per button and album, a day-wise table, and a reset button.
- **Buttons:** label, link, icon (visual picker) and look (Pink-orange, Purple-blue or Glass). Buttons can be added, removed, reordered or hidden. "Jaldi link badlo" edits all links at once, and "Link test karo" opens a link to check it.
- **Logo & Photos:** name, bio line, blue tick on/off, profile photo, 3 number boxes, and 3 bento photos.
- **Albums:** tapping anywhere on a card opens the link (clicks are counted). Each album has a category (shown as a round story that scrolls to the album), an optional badge, 3 photos and a description.
- **Text, Services, Footer, Rang (colours), Password.**

Saving puts link changes live within about 0.1 s.

## How it's built

| Part | How |
|---|---|
| Public page | React Server Component, pre-rendered as static HTML and rebuilt instantly on save (`revalidatePath`) |
| Admin | React client app (`src/components/admin`) + route handlers under `/api/admin/*` |
| Clicks | `/go/<id>` and `/album/<id>` count the click, then redirect to the latest link |
| Live | Page pings `/api/ping` every 25 s while visible; counted in memory, saved every minute |
| Data | `data/` folder: settings.json, stats.json, live.json, auth.json, uploads/ (no database) |
| Photos | Uploads re-encoded to WebP with sharp; small copies at `/img/<w>/<file>` with srcset |
| Fonts & icons | Self-hosted (no Google/CDN requests) |

## Tested

Run behind nginx, the same setup as on the VPS (200 parallel users, 20 s each):

| Test | Requests/sec | Avg latency | Errors |
|---|---|---|---|
| Landing page | ~8,400 | 24 ms | 0 |
| Resized photo | ~5,500 | 37 ms | 0 |
| Visit counter / live ping / button click | ~1,300 | ~150 ms | 0 |

1 lakh visitors/day is about 1–2 per second on average, so these numbers leave a very large margin. During an update the site kept serving the whole time; only the final restart caused 1 failed request.

Security checks that passed: script injection in every field, `javascript:` links, a fake (non-image) upload, path traversal, admin API calls without login or without the admin header, colour/style/icon injection, unknown extra fields (dropped), and password change logging out other devices.

## Deploy on the VPS (other sites keep running)

This app uses its own name (`isha-landing`), port (`3012`) and nginx file.

1. Point DNS **A** records for `@` and `www` to the VPS IP.
2. **Deploy key**, done once so updates never ask for a token:
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/isha_deploy -N "" -C "isha-vps"
   cat ~/.ssh/isha_deploy.pub    # GitHub repo → Settings → Deploy keys → Add (read-only)
   cat >> ~/.ssh/config <<'EOC'

   Host github-isha
     HostName github.com
     User git
     IdentityFile ~/.ssh/isha_deploy
     IdentitiesOnly yes
   EOC
   ssh -o StrictHostKeyChecking=accept-new -T github-isha
   ```
3. Install (prints the admin password at the end):
   ```bash
   cd /var/www
   git clone git@github-isha:Pranjalhu/Isha-landing-page-.git
   cd Isha-landing-page-
   sudo bash deploy/setup.sh yourdomain.com
   ```

- **Update:** `cd /var/www/Isha-landing-page- && bash deploy/update.sh`. It builds next to the live site, then swaps the new build in.
- **Backup:** copy the `data/` folder.
- **Forgot the password:** `rm data/auth.json && pm2 restart isha-landing`. The `ADMIN_PASSWORD` in `.env` then works again.
- **Load test on the VPS** (not counted in stats): `HOST_HEADER=yourdomain.com node loadtest/run.mjs http://127.0.0.1:80`

## Develop

```bash
npm ci
cp .env.example .env   # set ADMIN_PASSWORD
npm run dev            # http://localhost:3012
npm run typecheck
```
