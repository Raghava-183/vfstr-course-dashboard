# Agentic Tools — Course Dashboard

Unit-wise video dashboard for the **Department of Computer Applications, School of Computing &
Informatics, VFSTR**.

Faculty administrators paste a demonstration video link for each unit and edit the list of primary
topics discussed in that recording. Students sign in, watch the video, read the topics, copy the
sample classroom prompts and see their assignment.

Built with Next.js 16 (App Router), React 19 and Postgres. Designed to deploy on Vercel.

---

## What is in the box

| Area | What it does |
| --- | --- |
| `/login`, `/register` | Admin login and student self-registration |
| `/dashboard` | Subject tabs — Agentic Tools is seeded, more subjects slot in later |
| `/subject/agentic-tools` | The five units as 3D cards, plus the five-step teaching methodology |
| `/subject/agentic-tools/unit/[n]` | Video player, **primary topics discussed**, activities, sample prompts, tool comparison, additional-tools matrix, assignment |
| `/admin` | Paste video links, edit topics, add or delete videos per unit, view registered students |

The whole Agentic Tools syllabus from the faculty guide is pre-seeded: 5 units, 10 primary tools,
17 additional tools, every activity, every sample prompt, both comparison tables per unit and all
five assignments. Each unit also arrives with a default topic list so the admin only has to paste
a link.

---

## Deploying to Vercel

### 1. Push this folder to GitHub

```bash
git init
git add .
git commit -m "Agentic Tools dashboard"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### 2. Import the repo on Vercel

<https://vercel.com/new> → pick the repo → **Deploy**. The first deploy will fail to load data,
which is expected until step 3.

### 3. Create the database

In the Vercel dashboard: **Storage → Create Database → Postgres**, then connect it to this
project. Vercel adds `POSTGRES_URL` and friends to the project's environment variables
automatically.

### 4. Add the remaining environment variables

**Settings → Environment Variables** (apply to Production, Preview and Development):

| Name | Value |
| --- | --- |
| `AUTH_SECRET` | a long random string — generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `ADMIN_USERNAME` | `213` |
| `ADMIN_PASSWORD` | `Vfstr@123` |

### 5. Create the tables and seed the syllabus

Run once from your machine:

```bash
npm install
npx vercel link          # connect this folder to the Vercel project
npx vercel env pull .env.local
npm run db:setup
```

`db:setup` creates every table, seeds the Agentic Tools syllabus and creates the admin account.
It is safe to run again later — it never deletes video links you have already saved.

### 6. Redeploy

**Deployments → ⋯ → Redeploy**, then open the site and sign in as `213`.

---

## Running locally

```bash
npm install
cp .env.example .env.local     # fill in POSTGRES_URL and AUTH_SECRET
npm run db:setup
npm run dev                    # http://localhost:3000
```

Any Postgres works — Vercel Postgres, Neon, Supabase, Railway, Docker or a local server. The app
reads `POSTGRES_URL`, or `DATABASE_URL` if that is what your provider set, and enables TLS
automatically for anything that is not localhost (`lib/sql.ts`).

---

## Day-to-day: adding a video

1. Sign in as the admin.
2. Find the unit on `/admin`.
3. Paste the link into **Video link**. YouTube, Google Drive, Vimeo and direct `.mp4` links all
   play inside the page — the panel tells you which one it recognised.
4. Edit the **primary topics discussed in this video** list. These appear under the player for
   students. A default list from the syllabus is already filled in.
5. **Save video & topics.** It is live for students immediately.

Use **+ Add another video to Unit n** when a unit needs more than one recording — students get
tabs above the player.

### Accepted link formats

| Source | Example |
| --- | --- |
| YouTube | `https://www.youtube.com/watch?v=XXXX` · `https://youtu.be/XXXX` |
| YouTube playlist | `https://www.youtube.com/playlist?list=XXXX` |
| Google Drive | `https://drive.google.com/file/d/XXXX/view` (set sharing to *Anyone with the link*) |
| Vimeo | `https://vimeo.com/XXXXXXXX` |
| Direct file | any `.mp4`, `.webm`, `.mov` URL |

---

## Adding the next subject

Subjects are rows in the `subjects` table, and they appear as tabs automatically. To add one,
copy the `SUBJECT` / `UNITS` shape in `scripts/seed-data.mjs` into a new seed file and insert it,
or insert the rows directly:

```sql
INSERT INTO subjects (slug, name, code, tagline, sort_order)
VALUES ('data-science', 'Data Science', 'DS', 'Course hub', 2);
```

Then add its units and one video row per unit. Nothing in the UI needs changing.

---

## Accounts

- **Admin** — username `213`, password `Vfstr@123`. Change it by updating `ADMIN_PASSWORD` in
  Vercel and running `npm run db:setup` again.
- **Students** — register themselves at `/register` using their roll number. The admin can see
  and remove student accounts at the bottom of `/admin`.

Passwords are stored as bcrypt hashes. Sessions are signed JWTs in an httpOnly cookie, valid for
seven days.

---

## Project layout

```
app/
  (auth)/login, (auth)/register     sign in and student registration
  (app)/dashboard                   subject tabs
  (app)/subject/[slug]              units grid + teaching methodology
  (app)/subject/[slug]/unit/[n]     video, topics, activities, prompts, assignment
  (app)/admin                       video links, topics, students
  actions/                          server actions (auth, admin, progress)
  globals.css                       design tokens, chevron header, 3D motion
components/
  ChevronHeader.tsx                 the department header, drawn in CSS + SVG
  UnitVideos.tsx                    player, video tabs, topic list
  VideoEditor.tsx                   admin link + topic editor
  TiltCard.tsx, Reveal.tsx          3D tilt and scroll-reveal
lib/
  sql.ts                            pooled Postgres connection + query helper
  db.ts                             every query
  auth.ts, guards.ts                sessions and route protection
  video.ts                          turns a share link into an embed
scripts/
  setup-db.mjs                      schema + seed
  seed-data.mjs                     the Agentic Tools syllabus
```

---

## Keeping dependencies healthy

Check for security advisories every few months:

```bash
npm audit
```

As of the last update this project reports **0 vulnerabilities** on Next.js 16.4.6 and React 19.3.1.
If `npm audit` later flags Next.js, upgrade within the same major version first:

```bash
npm install next@16
npm run build      # confirm it still builds before pushing
```
