# Nami

A fitness web app for women: workouts, programs, meal plans, cycle tracking and reminders, in Georgian and English.
Next.js (App Router), MongoDB, Web Push.

## Run it locally

```bash
npm install
npm run setup     # creates .env.local with fresh secrets (first time only)
npm run dev:db    # local MongoDB with starter content; keep it running
npm run dev       # in a second terminal, http://localhost:3000
```

The admin page is at `/admin`. Its password is `ADMIN_PASSWORD` in `.env.local`.

| Command | What it does |
| --- | --- |
| `npm test` | Tests for cycle, plan, reminder and content rules |
| `npm run typecheck`, `npm run lint` | Code checks |
| `npm run seed` | Adds missing starter content to the database in `.env.local`. `-- --overwrite` resets starter items to the original text |

## Deploy to Vercel

1. Create a MongoDB Atlas cluster. Vercel has no fixed addresses on most plans, so Atlas must allow access from anywhere (`0.0.0.0/0`); use a long database password.
2. Put the Atlas address in `.env.local` as `MONGODB_URI`, then run `npm run seed` once.
3. Import the project in Vercel and add every variable from `.env.example`. Use new secrets, not the local ones. Create push keys with `npx web-push generate-vapid-keys`; changing them later disconnects existing subscribers.
4. Create a job at an external scheduler (for example cron-job.org): `GET https://<your-site>/api/cron` every 5 minutes, with the header `Authorization: Bearer <CRON_SECRET>`.

`PREMIUM_UNLOCKED` and `NEXT_PUBLIC_VAPID_PUBLIC_KEY` are read at build time: redeploy after changing them.

## How it works

- **No accounts yet.** Profile, cycle, workouts and weights live in the browser (`src/lib/store.ts`). Clearing browser data deletes them.
- **What the server stores about a user:** only if she turns on notifications: the push address, language, time zone, reminder settings and next expected period date.
- **Premium** is a lock without payment. Locked programs and meal plans are never sent to the browser. The weekly plan and phase tips are hidden in the interface only, until accounts exist.
- **Content** is edited in `/admin`. Starter content is in `src/content`.

## Before a public launch

- Have a qualified professional review the prenatal and postnatal workouts, and a native editor review the Georgian text.
- Replace the exercise photos. They come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense), but check where the photos originally came from before commercial use.
- Add a privacy policy. Cycle data is sensitive health data in many countries.
