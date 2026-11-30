/**
 * Creates every table and seeds the Agentic Tools syllabus + the admin account.
 * Safe to run more than once - it never deletes video links you have already saved.
 *
 *   vercel env pull .env.local
 *   npm run db:setup
 */
import pg from "pg";
import bcrypt from "bcryptjs";
import { SUBJECT, UNITS, METHODOLOGY } from "./seed-data.mjs";

// This script runs once from your machine, so a plain client is fine - it talks
// to Vercel Postgres, Neon, Supabase or a local server equally well.
const CONNECTION =
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  "";

const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/i.test(CONNECTION);

const client = new pg.Client({
  connectionString: CONNECTION,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});

/** Tagged template that parameterises every interpolated value. */
function sql(strings, ...values) {
  let text = "";
  strings.forEach((part, i) => {
    text += part;
    if (i < values.length) text += `$${i + 1}`;
  });
  return client.query(text, values);
}

async function schema() {
  await sql`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'student',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    tagline TEXT NOT NULL DEFAULT '',
    accent TEXT NOT NULL DEFAULT '#1d4ed8',
    methodology JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 1,
    is_published BOOLEAN NOT NULL DEFAULT TRUE
  )`;

  await sql`CREATE TABLE IF NOT EXISTS units (
    id SERIAL PRIMARY KEY,
    subject_id INT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    number INT NOT NULL,
    title TEXT NOT NULL,
    primary_tools TEXT[] NOT NULL DEFAULT '{}',
    additional_tools TEXT[] NOT NULL DEFAULT '{}',
    objective TEXT NOT NULL DEFAULT '',
    assignment TEXT NOT NULL DEFAULT '',
    application TEXT NOT NULL DEFAULT '',
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE (subject_id, number)
  )`;

  await sql`CREATE TABLE IF NOT EXISTS videos (
    id SERIAL PRIMARY KEY,
    unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT '',
    url TEXT,
    description TEXT NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS topics (
    id SERIAL PRIMARY KEY,
    video_id INT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    tool TEXT NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 1
  )`;

  await sql`CREATE TABLE IF NOT EXISTS tool_docs (
    id SERIAL PRIMARY KEY,
    unit_id INT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    tool TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    image_url TEXT,
    caption TEXT NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 1,
    UNIQUE (unit_id, tool)
  )`;

  await sql`CREATE TABLE IF NOT EXISTS watched (
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    video_id INT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, video_id)
  )`;

  // Added after the first release - safe on existing databases.
  await sql`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS handbook_url TEXT`;
  await sql`ALTER TABLE subjects ADD COLUMN IF NOT EXISTS handbook_label TEXT NOT NULL DEFAULT 'Student Handbook'`;

  await sql`CREATE INDEX IF NOT EXISTS idx_units_subject ON units(subject_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_videos_unit ON videos(unit_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_topics_video ON topics(video_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tooldocs_unit ON tool_docs(unit_id)`;
  console.log("  tables ready");
}

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME || "213";
  const password = process.env.ADMIN_PASSWORD || "Vfstr@123";
  const hash = await bcrypt.hash(password, 10);
  await sql`
    INSERT INTO users (username, password_hash, full_name, role)
    VALUES (${username}, ${hash}, 'Administrator', 'admin')
    ON CONFLICT (username) DO UPDATE
      SET password_hash = EXCLUDED.password_hash, role = 'admin'
  `;
  console.log(`  admin account ready (username: ${username})`);
}

async function seedSyllabus() {
  const { rows: subjectRows } = await sql`
    INSERT INTO subjects (slug, name, code, tagline, accent, methodology, sort_order)
    VALUES (${SUBJECT.slug}, ${SUBJECT.name}, ${SUBJECT.code}, ${SUBJECT.tagline},
            ${SUBJECT.accent}, ${JSON.stringify(METHODOLOGY)}::jsonb, ${SUBJECT.sortOrder})
    ON CONFLICT (slug) DO UPDATE
      SET name = EXCLUDED.name, tagline = EXCLUDED.tagline,
          accent = EXCLUDED.accent, methodology = EXCLUDED.methodology
    RETURNING id
  `;
  const subjectId = subjectRows[0].id;

  for (const u of UNITS) {
    const content = JSON.stringify({
      activities: u.activities,
      comparison: u.comparison,
      matrix: u.matrix,
    });
    const { rows: unitRows } = await sql`
      INSERT INTO units (subject_id, number, title, primary_tools, additional_tools,
                         objective, assignment, application, content)
      VALUES (${subjectId}, ${u.number}, ${u.title}, ${u.primaryTools}, ${u.additionalTools},
              ${u.objective}, ${u.assignment}, ${u.application}, ${content}::jsonb)
      ON CONFLICT (subject_id, number) DO UPDATE
        SET title = EXCLUDED.title, primary_tools = EXCLUDED.primary_tools,
            additional_tools = EXCLUDED.additional_tools, objective = EXCLUDED.objective,
            assignment = EXCLUDED.assignment, application = EXCLUDED.application,
            content = EXCLUDED.content
      RETURNING id
    `;
    const unitId = unitRows[0].id;

    // One placeholder video per unit, waiting for the admin to paste a link.
    const { rows: existing } = await sql`SELECT id FROM videos WHERE unit_id = ${unitId} ORDER BY id LIMIT 1`;
    let videoId;
    if (existing.length) {
      videoId = existing[0].id;
    } else {
      const { rows } = await sql`
        INSERT INTO videos (unit_id, title, url, sort_order)
        VALUES (${unitId}, ${`Unit ${u.number} — Core Demonstration`}, NULL, 1)
        RETURNING id
      `;
      videoId = rows[0].id;
      // Default topic list, taken from the syllabus. The admin can edit it later.
      let i = 1;
      for (const t of u.topics) {
        await sql`INSERT INTO topics (video_id, label, tool, sort_order)
                  VALUES (${videoId}, ${t.label}, ${t.tool}, ${i++})`;
      }
    }
    // One infographic slot per tool, so the admin only pastes links.
    let order = 1;
    for (const tool of [...u.primaryTools, ...u.additionalTools]) {
      await sql`INSERT INTO tool_docs (unit_id, tool, title, sort_order)
                VALUES (${unitId}, ${tool}, ${tool}, ${order++})
                ON CONFLICT (unit_id, tool) DO NOTHING`;
    }

    const toolCount = u.primaryTools.length + u.additionalTools.length;
    console.log(`  unit ${u.number} seeded (${u.topics.length} topics, ${toolCount} tool slots)`);
  }
}

async function main() {
  if (!CONNECTION) {
    console.error(
      "No database connection string found.\n" +
        "Create the Postgres store in Vercel, then run:\n" +
        "  npx vercel link\n" +
        "  npx vercel env pull .env.local\n" +
        "Expected POSTGRES_URL or DATABASE_URL in .env.local"
    );
    process.exit(1);
  }
  console.log("Setting up database...");
  await client.connect();
  await schema();
  await seedAdmin();
  await seedSyllabus();
  await client.end();
  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
