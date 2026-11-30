import "server-only";
import { sql } from "./sql";
import type { Subject, Unit, Video, Topic, ToolDoc } from "./types";

export async function getSubjects(): Promise<Subject[]> {
  const { rows } = await sql`
    SELECT id, slug, name, code, tagline, accent, methodology, handbook_url, handbook_label
    FROM subjects WHERE is_published = TRUE
    ORDER BY sort_order, name`;
  return rows.map(mapSubject);
}

export async function getSubject(slug: string): Promise<Subject | null> {
  const { rows } = await sql`
    SELECT id, slug, name, code, tagline, accent, methodology, handbook_url, handbook_label
    FROM subjects WHERE slug = ${slug} LIMIT 1`;
  return rows.length ? mapSubject(rows[0]) : null;
}

function mapSubject(r: any): Subject {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    code: r.code,
    tagline: r.tagline,
    accent: r.accent,
    methodology: Array.isArray(r.methodology) ? r.methodology : [],
    handbookUrl: r.handbook_url ?? null,
    handbookLabel: r.handbook_label || "Student Handbook",
  };
}

export async function saveHandbook(subjectId: number, url: string | null, label: string) {
  await sql`UPDATE subjects
            SET handbook_url = ${url}, handbook_label = ${label || "Student Handbook"}
            WHERE id = ${subjectId}`;
}

/** All units of a subject, each with its videos and each video's topic list. */
export async function getUnits(subjectId: number, userId?: number): Promise<Unit[]> {
  const { rows: unitRows } = await sql`
    SELECT id, number, title, primary_tools, additional_tools,
           objective, assignment, application, content
    FROM units WHERE subject_id = ${subjectId} ORDER BY number`;
  if (!unitRows.length) return [];

  const unitIds = unitRows.map((u) => u.id);
  const { rows: videoRows } = await sql.query(
    `SELECT id, unit_id, title, url, description, sort_order
     FROM videos WHERE unit_id = ANY($1::int[]) ORDER BY sort_order, id`,
    [unitIds]
  );

  const videoIds = videoRows.map((v) => v.id);
  const topicRows = videoIds.length
    ? (
        await sql.query(
          `SELECT id, video_id, label, tool, sort_order
           FROM topics WHERE video_id = ANY($1::int[]) ORDER BY sort_order, id`,
          [videoIds]
        )
      ).rows
    : [];

  let watchedIds = new Set<number>();
  if (userId && videoIds.length) {
    const { rows } = await sql.query(
      `SELECT video_id FROM watched WHERE user_id = $1 AND video_id = ANY($2::int[])`,
      [userId, videoIds]
    );
    watchedIds = new Set(rows.map((r) => r.video_id));
  }

  const { rows: docRows } = await sql.query(
    `SELECT id, unit_id, tool, title, image_url, caption, sort_order
     FROM tool_docs WHERE unit_id = ANY($1::int[]) ORDER BY sort_order, id`,
    [unitIds]
  );
  const docsByUnit = new Map<number, ToolDoc[]>();
  for (const d of docRows) {
    const list = docsByUnit.get(d.unit_id) ?? [];
    list.push({
      id: d.id,
      tool: d.tool,
      title: d.title,
      imageUrl: d.image_url,
      caption: d.caption,
      sortOrder: d.sort_order,
    });
    docsByUnit.set(d.unit_id, list);
  }

  const topicsByVideo = new Map<number, Topic[]>();
  for (const t of topicRows) {
    const list = topicsByVideo.get(t.video_id) ?? [];
    list.push({ id: t.id, label: t.label, tool: t.tool, sortOrder: t.sort_order });
    topicsByVideo.set(t.video_id, list);
  }

  const videosByUnit = new Map<number, Video[]>();
  for (const v of videoRows) {
    const list = videosByUnit.get(v.unit_id) ?? [];
    list.push({
      id: v.id,
      unitId: v.unit_id,
      title: v.title,
      url: v.url,
      description: v.description,
      sortOrder: v.sort_order,
      topics: topicsByVideo.get(v.id) ?? [],
      watched: watchedIds.has(v.id),
    });
    videosByUnit.set(v.unit_id, list);
  }

  return unitRows.map((u) => ({
    id: u.id,
    number: u.number,
    title: u.title,
    primaryTools: u.primary_tools ?? [],
    additionalTools: u.additional_tools ?? [],
    objective: u.objective,
    assignment: u.assignment,
    application: u.application,
    content: u.content ?? {},
    videos: videosByUnit.get(u.id) ?? [],
    toolDocs: docsByUnit.get(u.id) ?? [],
  }));
}

export async function getUnit(subjectId: number, number: number, userId?: number): Promise<Unit | null> {
  const units = await getUnits(subjectId, userId);
  return units.find((u) => u.number === number) ?? null;
}

/* ---------- admin mutations ---------- */

export async function saveVideo(videoId: number, title: string, url: string | null, description: string) {
  await sql`UPDATE videos SET title = ${title}, url = ${url}, description = ${description},
            updated_at = NOW() WHERE id = ${videoId}`;
}

export async function addVideo(unitId: number, title: string) {
  const { rows } = await sql`
    SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM videos WHERE unit_id = ${unitId}`;
  const { rows: created } = await sql`
    INSERT INTO videos (unit_id, title, sort_order)
    VALUES (${unitId}, ${title}, ${rows[0].next}) RETURNING id`;
  return created[0].id as number;
}

export async function deleteVideo(videoId: number) {
  await sql`DELETE FROM videos WHERE id = ${videoId}`;
}

export async function replaceTopics(videoId: number, topics: { label: string; tool: string }[]) {
  await sql`DELETE FROM topics WHERE video_id = ${videoId}`;
  let i = 1;
  for (const t of topics) {
    if (!t.label.trim()) continue;
    await sql`INSERT INTO topics (video_id, label, tool, sort_order)
              VALUES (${videoId}, ${t.label.trim()}, ${t.tool.trim()}, ${i++})`;
  }
}

export type PrismUnit = {
  subjectSlug: string;
  subjectName: string;
  unitNumber: number;
  unitTitle: string;
  items: { id: number; tool: string; title: string; imageUrl: string; caption: string }[];
};

/** Every tool infographic that actually has a link, grouped by unit, for the Prism panel. */
export async function getPrismDocs(): Promise<PrismUnit[]> {
  const { rows } = await sql`
    SELECT s.slug AS subject_slug, s.name AS subject_name,
           u.number AS unit_number, u.title AS unit_title,
           t.id, t.tool, t.title, t.image_url, t.caption
    FROM tool_docs t
    JOIN units u ON u.id = t.unit_id
    JOIN subjects s ON s.id = u.subject_id
    WHERE t.image_url IS NOT NULL AND t.image_url <> ''
    ORDER BY s.sort_order, u.number, t.sort_order, t.id`;

  const groups = new Map<string, PrismUnit>();
  for (const r of rows) {
    const key = `${r.subject_slug}#${r.unit_number}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        subjectSlug: r.subject_slug,
        subjectName: r.subject_name,
        unitNumber: r.unit_number,
        unitTitle: r.unit_title,
        items: [],
      };
      groups.set(key, g);
    }
    g.items.push({
      id: r.id,
      tool: r.tool,
      title: r.title || r.tool,
      imageUrl: r.image_url,
      caption: r.caption ?? "",
    });
  }
  return [...groups.values()];
}

/** Saves every tool infographic of one unit in a single pass. */
export async function saveToolDocs(
  rows: { id: number; title: string; imageUrl: string | null; caption: string }[]
) {
  for (const r of rows) {
    await sql`UPDATE tool_docs
              SET title = ${r.title}, image_url = ${r.imageUrl}, caption = ${r.caption}
              WHERE id = ${r.id}`;
  }
}

export async function setWatched(userId: number, videoId: number, watched: boolean) {
  if (watched) {
    await sql`INSERT INTO watched (user_id, video_id) VALUES (${userId}, ${videoId})
              ON CONFLICT DO NOTHING`;
  } else {
    await sql`DELETE FROM watched WHERE user_id = ${userId} AND video_id = ${videoId}`;
  }
}

/* ---------- users ---------- */

export async function findUser(username: string) {
  const { rows } = await sql`
    SELECT id, username, password_hash, full_name, role
    FROM users WHERE LOWER(username) = LOWER(${username}) LIMIT 1`;
  return rows[0] ?? null;
}

export async function createStudent(username: string, passwordHash: string, fullName: string) {
  const { rows } = await sql`
    INSERT INTO users (username, password_hash, full_name, role)
    VALUES (${username}, ${passwordHash}, ${fullName}, 'student')
    RETURNING id, username, full_name, role`;
  return rows[0];
}

export async function listStudents() {
  const { rows } = await sql`
    SELECT u.id, u.username, u.full_name, u.created_at,
           (SELECT COUNT(*) FROM watched w WHERE w.user_id = u.id) AS watched_count
    FROM users u WHERE u.role = 'student' ORDER BY u.created_at DESC LIMIT 500`;
  return rows;
}

export async function deleteStudent(id: number) {
  await sql`DELETE FROM users WHERE id = ${id} AND role = 'student'`;
}

export async function statsOverview(subjectId: number) {
  const { rows } = await sql`
    SELECT
      (SELECT COUNT(*) FROM units WHERE subject_id = ${subjectId}) AS units,
      (SELECT COUNT(*) FROM videos v JOIN units un ON un.id = v.unit_id
        WHERE un.subject_id = ${subjectId}) AS videos,
      (SELECT COUNT(*) FROM videos v JOIN units un ON un.id = v.unit_id
        WHERE un.subject_id = ${subjectId} AND v.url IS NOT NULL AND v.url <> '') AS live,
      (SELECT COUNT(*) FROM users WHERE role = 'student') AS students`;
  return rows[0];
}
