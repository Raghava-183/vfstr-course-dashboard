import Link from "next/link";
import { requireUser } from "@/lib/guards";
import { getSubjects, getUnits } from "@/lib/db";
import TiltCard from "@/components/TiltCard";
import Reveal from "@/components/Reveal";
import type { Subject } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();

  let subjects: Subject[] = [];
  let dbError = false;
  try {
    subjects = await getSubjects();
  } catch {
    dbError = true;
  }

  const primary = subjects[0];
  let unitCount = 0;
  let liveCount = 0;
  let totalVideos = 0;
  if (primary) {
    try {
      const units = await getUnits(primary.id, user.id);
      unitCount = units.length;
      for (const u of units) {
        totalVideos += u.videos.length;
        liveCount += u.videos.filter((v) => v.url).length;
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <main className="page">
      {dbError && (
        <div className="alert err" style={{ marginBottom: 20 }}>
          The database is not reachable yet. Run <code>npm run db:setup</code> after pulling the Vercel
          Postgres environment variables.
        </div>
      )}

      <section className="hero">
        <span className="eyebrow">Department of Computer Applications</span>
        <h1>Course Dashboard</h1>
        <p>
          Unit-wise video demonstrations with the primary topics covered in each recording, sample
          classroom prompts, tool comparisons and student assignments — all in one place.
        </p>
        <div className="stat-strip">
          <div className="stat">
            <b>{subjects.length}</b>
            <span>Subjects</span>
          </div>
          <div className="stat">
            <b>{unitCount}</b>
            <span>Units</span>
          </div>
          <div className="stat">
            <b>
              {liveCount}
              <small style={{ fontSize: 16, opacity: 0.55 }}>/{totalVideos}</small>
            </b>
            <span>Videos live</span>
          </div>
        </div>
      </section>

      <div style={{ height: 30 }} />

      <h2 className="section-title">Subjects</h2>
      <p className="section-sub">Pick a subject to open its units.</p>

      {subjects.length === 0 && !dbError ? (
        <div className="card empty-state">No subjects published yet.</div>
      ) : (
        <div className="grid-units">
          {subjects.map((s, i) => (
            <Reveal key={s.id} delay={i * 70}>
              <TiltCard href={`/subject/${s.slug}`} className="unit-card">
                <div className="unit-no">{s.code || s.name.slice(0, 2).toUpperCase()}</div>
                <h3 className="unit-title">{s.name}</h3>
                <p className="unit-app">{s.tagline}</p>
                <div className="unit-foot">
                  <span className="chip ghost">Open course</span>
                  <span className="go">
                    View units <Arrow />
                  </span>
                </div>
              </TiltCard>
            </Reveal>
          ))}

          <Reveal delay={subjects.length * 70}>
            <div className="card unit-card" style={{ borderStyle: "dashed", background: "rgba(255,255,255,.55)" }}>
              <div className="unit-no" style={{ background: "linear-gradient(140deg,#8ea6c9,#b9c9e0)" }}>
                +
              </div>
              <h3 className="unit-title">More subjects coming</h3>
              <p className="unit-app">
                Additional subjects appear here as tabs once they are added to the database.
              </p>
              {user.role === "admin" && (
                <div className="unit-foot">
                  <span className="chip gold">Admin</span>
                  <Link href="/admin" className="go">
                    Manage content <Arrow />
                  </Link>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      )}
    </main>
  );
}

function Arrow() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
