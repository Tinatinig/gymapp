# Fitwomen

A fitness web app for women: workouts, programs, meal plans, cycle tracking and reminders, in Georgian, English and Spanish.
Next.js (App Router), MongoDB, Better Auth, Web Push.

## Run it locally

```bash
npm install
npm run setup     # creates .env.local with fresh secrets (first time only)
npm run dev:db    # local MongoDB with starter content; keep it running
npm run dev       # in a second terminal, http://localhost:3000
```

The admin page is part of the site, at `/en/admin`. The admin sees a link to it in the menu. Its sections are Overview, Statistics, Users, Messages, Photos and Content. Users lists everyone with their contact and sign-up details, and gives, extends or ends Premium for each of them. The Google accounts in `ADMIN_EMAIL` are the owners (several emails: put commas between them). An owner can always open it, and turns admin access on or off for any other account with the button in its row. The Admins tab lists everyone who has access. Statistics shows where visitors come from (the site or app before this one, or `utm_source` in the link, for example `/?utm_source=instagram`) and how many of them make an account. The country and city are known only for accounts made on Vercel. Content is edited at `/admin/exercises`, `/admin/workouts`, `/admin/programs`, `/admin/recipes` and `/admin/mealPlans`.

| Command | What it does |
| --- | --- |
| `npm test` | Tests for cycle, plan, reminder, content and account data rules |
| `npm run typecheck`, `npm run lint` | Code checks |
| `npm run seed` | Adds missing starter content to the database in `.env.local`. `-- --overwrite` resets starter items to the original text |

## Deploy to Vercel

1. Create a MongoDB Atlas cluster. Vercel has no fixed addresses on most plans, so Atlas must allow access from anywhere (`0.0.0.0/0`); use a long database password.
2. Run `npm run atlas -- 'mongodb+srv://<user>:<db_password>@<host>/'`, leaving `<db_password>` as it is. It asks for the password, saves the address in `.env.local` and runs `npm run seed`.
3. Import the project in Vercel and add every variable from `.env.example`. Use new secrets, not the local ones. Create push keys with `npx web-push generate-vapid-keys`; changing them later disconnects existing subscribers.
4. Create a job at an external scheduler (for example cron-job.org): `GET https://<your-site>/api/cron` every 5 minutes, with the header `Authorization: Bearer <CRON_SECRET>`.

To change settings on the live site later, edit `.env.vercel` (git-ignored) and open `scripts/vercel-settings.command`. It saves them in Vercel, redeploys and checks the site. Pushing to `main` also deploys.

`PREMIUM_UNLOCKED` and `NEXT_PUBLIC_VAPID_PUBLIC_KEY` are read at build time: redeploy after changing them.

Workouts, meals and programs are built into the pages, so the build reads the database, which must already have content. A later change in the database shows on the site within about an hour, or at once after a redeploy. `vercel.json` runs the server in Frankfurt: keep it close to the database.

## How it works

- **Accounts are optional.** Without one, profile, cycle, workouts and weights live only in the browser (`src/lib/store.ts`). With one, the browser copy is also saved to MongoDB (`src/lib/sync.ts`, `src/app/api/state`), one document per user in `userState`. If two devices change data at once, the versions are merged. An entry removed on one device can come back if the other device had unsaved changes.
- **Sign-in** is email and password, or Google, through Better Auth (`src/lib/auth.ts`). The Google button appears when both `GOOGLE_` settings are set; they are read at build time. Google is not joined to an existing password account with the same email, because that email was never verified. No emails are sent, so addresses are not verified and there is no "forgot password" yet.
- **What the server stores about a user:** with an account, her name, email, password hash, sessions and app data; deleting the account in Settings removes them. With notifications on, also the push address, language, time zone, reminder settings and next expected period date.
- **Premium** is a lock without payment. The admin gives it to an account (`src/lib/premium.ts`), and `PREMIUM_UNLOCKED=true` opens it for everyone. Locked meal plans are never sent to the browser. For locked programs the Workouts page sends the card and the ids of their workouts, which it needs to match her goal and equipment. The weekly plan and phase tips are hidden in the interface only.
- **Mama Premium** ($11.99 a month) is the paid part of `/mama`, the pregnancy and after-birth page. It has its own free week, dates and requests on the account (`planOf` in `src/lib/premium.ts`), and it also opens Premium. Premium alone does not open it. Its workouts are in `src/content/mama.ts`, its exercises in `src/content/mama-moves.ts`, and `src/lib/mama.ts` decides which week each workout suits.
- **Challenges** are in `src/lib/challenges.ts`, and the workout of each day in `src/content/challenge-days.ts`, which only the server reads. The admin opens a paid one for good on the Users page; Premium does not include them. A missed date costs nothing: the same day waits.
- **Messages** from the contact page go to `messages` and are read at `/admin/messages` under the language (`src/lib/messages.ts`). No email is sent; the admin answers from their own mail app. Five a day per account or internet address, kept for a year at most.
- **Photos** are uploaded by the admin at `/admin/photos` under the language and stored in Cloudinary (`src/lib/cloudinary.ts`). Uploads go through `src/app/api/photos`, which accepts only an admin and real JPG, PNG, WebP, AVIF or HEIC files up to 2 MB, at most 30 files in 10 minutes. Cloudinary saves them as WebP. Opening the Photos page, which also refreshes after an upload, saves each address in the `photos` collection in MongoDB; deleting a photo there removes it. The copied address goes in the Images field of an exercise; exercises with a clip show the clip instead.
- **Visits** are counted by our own code, without cookies: `src/components/visit-count.tsx` sends each opened page to `src/app/api/visit`, and `src/lib/visits.ts` works out the numbers. Visitors are told apart by a scrambled code whose key changes every day, so someone who comes on two days counts twice. Admins, bots, local work and previews are not counted. Kept for one year in `visits`.
- **The feed** on the main page is in `src/content/feed.ts`. Every piece of news needs a source link, and the order changes daily.
- **Personal plans** (premium, needs an account): `src/lib/personal.ts` makes a workout or a 3 or 7-day meal plan on our own server. It picks from the exercises and recipes in the database by her profile and the choices she taps; no data goes to any other service.
  Diet, allergies, equipment and the exercises allowed around birth are hard rules, tested in `tests/personal.test.ts`. A recipe outside the meal plans is used only when its `meals` field says which meals it suits. An account can make 20 plans and change 50 dishes in 24 hours; changing a library plan saves her own copy of it. Plans are stored in `personal` and removed with the account.
- **Content** is edited at the addresses above. Starter content is in `src/content`; its Spanish text is in `src/content/es.ts` and is also used for database items saved without Spanish.

## Before a public launch

- Have a qualified professional review the prenatal and postnatal workouts, and a native editor review the Georgian and Spanish texts.
- Exercise videos, food photos and covers are in `public/media`; sources and licences are in `public/media/SOURCES.md`. `src/lib/media.ts` lists what exists. The exercise clips are our own 3D animations; `scripts/clips` holds their source. Have a trainer review them. The photos in `public/exercises` are only a fallback for exercises without a clip; most show men. Check where they came from before commercial use, or delete them.
- Connect an email service for password reset and email verification.
- Have a lawyer check the legal pages, also the 14 days for money back on the refunds page. Cycle data is sensitive health data in many countries.
- Card payment is not connected. Women ask for Premium at `/premium`, and the admin opens it by hand. The price is `PRICE` in `src/lib/premium.ts`; the texts of the locked parts and the terms name it too.
