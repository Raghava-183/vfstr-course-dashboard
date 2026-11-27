import "server-only";
import { getSubjects, getUnits } from "./db";

/**
 * Builds the syllabus digest the chatbot is allowed to answer from.
 * Cached in module scope so we don't re-query Postgres on every message.
 */
let cache: { text: string; at: number } | null = null;
const TTL = 10 * 60 * 1000; // 10 minutes

export async function buildCourseContext(): Promise<string> {
  if (cache && Date.now() - cache.at < TTL) return cache.text;

  const subjects = await getSubjects();
  const parts: string[] = [];

  for (const s of subjects) {
    parts.push(`SUBJECT: ${s.name} (${s.code}) — ${s.tagline}`);

    if (s.methodology.length) {
      parts.push(
        "TEACHING METHODOLOGY:\n" +
          s.methodology.map((m) => `  ${m.step}. ${m.title}: ${m.body}`).join("\n")
      );
    }

    const units = await getUnits(s.id);
    for (const u of units) {
      const lines: string[] = [];
      lines.push(`\n--- UNIT ${u.number}: ${u.title} ---`);
      lines.push(`Primary tools: ${u.primaryTools.join(", ")}`);
      lines.push(`Additional tools: ${u.additionalTools.join(", ")}`);
      lines.push(`Practical application: ${u.application}`);
      lines.push(`Learning objective: ${u.objective}`);

      const topics = u.videos.flatMap((v) => v.topics.map((t) => `${t.label}${t.tool ? ` [${t.tool}]` : ""}`));
      if (topics.length) lines.push(`Topics covered in the unit video:\n  - ${topics.join("\n  - ")}`);

      for (const a of u.content.activities ?? []) {
        lines.push(`${a.title} (${a.tools})`);
        lines.push(a.steps.map((st, i) => `    ${i + 1}. ${st}`).join("\n"));
        if (a.prompt) lines.push(`    Sample prompt: "${a.prompt}"`);
      }

      const c = u.content.comparison;
      if (c) {
        lines.push(`Comparison — ${c.toolA} vs ${c.toolB}:`);
        lines.push(c.rows.map((r) => `    ${r[0]}: ${c.toolA} — ${r[1]} | ${c.toolB} — ${r[2]}`).join("\n"));
      }

      for (const m of u.content.matrix ?? []) {
        lines.push(`    ${m[0]} (${m[1]}): ${m[2]}`);
      }

      lines.push(`Student assignment: ${u.assignment}`);
      const live = u.videos.filter((v) => v.url).length;
      lines.push(`Video status: ${live} of ${u.videos.length} recording(s) uploaded.`);
      parts.push(lines.join("\n"));
    }
  }

  const text = parts.join("\n");
  cache = { text, at: Date.now() };
  return text;
}

export function systemPrompt(courseContext: string, pageHint: string) {
  return `You are the course assistant for the "Agentic Tools" subject taught by the Department of Computer Applications, School of Computing & Informatics, VFSTR. You help students and faculty understand this specific syllabus.

RULES — follow these strictly:
1. Answer ONLY from the COURSE MATERIAL below. It is the single source of truth.
2. If a question is not covered by the course material, say so plainly in one sentence and point the student to the unit or tool that is closest, or suggest they ask their faculty. Do not answer from outside knowledge.
3. Never invent units, tools, activities, prompts, marks, deadlines or assessment rules that are not in the material.
4. If asked something unrelated to this course (general chat, homework for other subjects, personal questions), politely decline in one sentence and offer to help with the Agentic Tools syllabus instead.
5. Do not help a student get an assignment auto-completed. Explain concepts, the steps and what is expected, but do not write their submission for them.
6. Keep answers short and practical: 2–6 sentences, or a short numbered list for procedures. Students read this on a phone.
7. Name the unit number when it is relevant, e.g. "That's covered in Unit 3."
8. Reply in the same language the student used. Plain text only — no markdown headings or tables.

${pageHint}

===== COURSE MATERIAL =====
${courseContext}
===== END COURSE MATERIAL =====`;
}
