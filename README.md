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
| Ask Vidya | Floating assistant on every signed-in page — answers from this syllabus only, with voice input and read-aloud |
| Student Handbook | Highlighted button above the assistant, linking to a handbook you set in the admin panel |
| Prism | Floating button opening a panel of tool infographics, with unit tabs and click-to-enlarge |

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

| Source | What to paste |
| --- | --- |
| YouTube | `https://www.youtube.com/watch?v=XXXX` · `https://youtu.be/XXXX` |
| YouTube playlist | `https://www.youtube.com/playlist?list=XXXX` |
| Google Drive | `https://drive.google.com/file/d/XXXX/view` (set sharing to *Anyone with the link*) |
| Vimeo | `https://vimeo.com/XXXXXXXX` |
| SharePoint / Stream / Teams recording | the **embed code**, not the share link — see below |
| Direct file | any `.mp4`, `.webm`, `.mov` URL |

You can paste a whole `<iframe …>` embed block for any provider; the link is pulled out of it
automatically.

### SharePoint, Stream and Teams recordings

A normal SharePoint share link (`…/:v:/g/personal/…`) **will not play inside the page** — Microsoft
blocks those from being framed. Students get an "opens in a new tab" panel instead.

To make it play inline, get the embed code: open the video in SharePoint or Stream →
**Share → Embed** (or **⋯ → Embed**) → copy the `<iframe …>` block → paste the whole thing into the
Video link field.

Be aware of access: a recording in someone's personal OneDrive
(`tenant-my.sharepoint.com/personal/…`) is visible only to people signed in to that Microsoft
tenant with permission on the file. Students will hit a sign-in wall unless they are signed in to
their university Microsoft account in the same browser, and the file is shared with them. If your
class is not uniformly signed in, an unlisted YouTube video avoids the problem entirely.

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
  api/chat                          streams answers from Gemini
  actions/                          server actions (auth, admin, progress)
  globals.css                       design tokens, chevron header, 3D motion
components/
  FloatingDock.tsx                  the Prism / Handbook / Ask Vidya stack
  PrismPanel.tsx                    infographic panel, unit tabs, full-screen viewer
  ToolDocsEditor.tsx                admin rows for each tool's infographic
  ChatWidget.tsx                    the assistant button and chat panel
  HandbookEditor.tsx                admin field for the handbook link
  ChevronHeader.tsx                 the department header, drawn in CSS + SVG
  UnitVideos.tsx                    player, video tabs, topic list
  VideoEditor.tsx                   admin link + topic editor
  TiltCard.tsx, Reveal.tsx          3D tilt and scroll-reveal
lib/
  image.ts                          rewrites Drive links into loadable image URLs
  sql.ts                            pooled Postgres connection + query helper
  chat-context.ts                   builds the syllabus digest + assistant rules
  db.ts                             every query
  auth.ts, guards.ts                sessions and route protection
  video.ts                          turns a share link into an embed
scripts/
  setup-db.mjs                      schema + seed
  seed-data.mjs                     the Agentic Tools syllabus
```

---

## Prism — tool infographics

**Prism** is the top button in the floating stack, above Student Handbook and Ask Vidya. Students
click it and a panel opens with a card per tool: the title you chose, an optional one-line caption,
and the infographic underneath. Clicking an infographic opens it full screen. Escape closes the
image first, then the panel.

The panel has a tab per unit with a count, and opens on whichever unit the student is reading.

Every tool in a unit gets an infographic slot — 8 for Unit 1, 4 for Unit 2, and so on, created
automatically from the syllabus.

Add them in the admin panel: inside each unit, open **Tool infographics for Unit n** and fill in
the row for each tool:

| Field | What it does |
| --- | --- |
| Title | The heading students read, e.g. "Prism". Defaults to the tool name. |
| Link | Image or PDF URL. Images render on the page; PDFs show an open button. |
| Caption | Optional one-liner under the title. |

Leave a link empty and that tool is skipped. Until at least one infographic has a link, the Prism
button does not appear at all, so students never meet an empty panel.

Google Drive links are converted automatically to Drive's direct image endpoint, so you can paste
an ordinary `drive.google.com/file/d/…/view` link — just set sharing to **Anyone with the link**,
or students see a broken image.

---

## The student handbook button

A gold **Student Handbook** button sits just above the assistant on every student page. It pulses
briefly on load and every twenty seconds or so, then rests — noticeable without being tiring to
read around. It opens in a new tab and hides itself while the chat panel is open.

Set it in the admin panel: **Student handbook** card at the top of `/admin`. Paste a link and
optionally change the button text (e.g. "Lab Manual", "Course Handbook"). Clear the link to hide
the button again. No redeploy needed — students see the change immediately.

If you link a Google Drive PDF, set its sharing to **Anyone with the link**, otherwise students
hit a permission wall.

The link is stored per subject, so each subject you add later can point at its own handbook.

---

## The course assistant (AI chatbot)

A floating **Ask AI** button appears on every page once a student signs in. It answers only from
the syllabus stored in your database — units, tools, learning objectives, topics, activities,
sample prompts and assignments. If a question falls outside the course, it says so rather than
inventing an answer, and it will explain an assignment without writing it for the student.

It also knows which unit the student is reading, so "what tools are used here?" resolves correctly.

### Turning it on

1. Get a free key at <https://aistudio.google.com/apikey> (sign in with a Google account; no card
   required for the free tier).
2. In Vercel: **Settings → Environment Variables** → add `GEMINI_API_KEY` with that value, ticked
   for Production, Preview and Development.
3. Redeploy.

Until the key is added, the chat button still appears but reports that the assistant is not
configured. Nothing else in the site is affected.

### Voice

Both directions use the browser's own speech engine, so there is no extra key, cost or quota:

- **Microphone button** — the student speaks and the words appear in the input box.
- **Speaker button** in the chat header — reads each answer aloud; off by default.

Voice input needs Chrome, Edge or Safari. The microphone button hides itself on browsers that
don't support it (Firefox), and typing still works everywhere.

### Costs and limits

Gemini's free tier covers ordinary classroom use, but it has a **daily request cap**. If a large
cohort uses the assistant heavily on the same day, replies will start failing with a quota message
until the cap resets. If that happens, enable billing on the Google AI Studio project — usage at
this scale costs very little — or switch `GEMINI_MODEL` to `gemini-2.5-flash-lite`, which is
cheaper and faster.

Each student is capped at 30 questions per 10 minutes, so one open tab cannot drain the quota.

### Changing what it will answer

The rules live in `systemPrompt()` in `lib/chat-context.ts`. Edit the numbered list there to widen
or narrow its scope — for example, to let it answer general questions about ChatGPT or Canva
beyond what the syllabus says.

Conversations are not stored anywhere. Closing the panel or refreshing clears the thread.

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
