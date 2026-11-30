import Link from "next/link";
import { requireAdmin } from "@/lib/guards";
import { getSubjects, getSubject, getUnits, listStudents, statsOverview } from "@/lib/db";
import VideoEditor from "@/components/VideoEditor";
import HandbookEditor from "@/components/HandbookEditor";
import ToolDocsEditor from "@/components/ToolDocsEditor";
import Reveal from "@/components/Reveal";
import { addVideoAction, deleteStudentAction } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  await requireAdmin();

  const { subject: subjectParam } = await searchParams;
  const subjects = await getSubjects();
  const slug = subjectParam ?? subjects[0]?.slug;
  const subject = slug ? await getSubject(slug) : null;

  if (!subject) {
    return (
      <main className="page">
        <div className="card empty-state">
          No subject found. Run <code>npm run db:setup</code> to seed the Agentic Tools syllabus.
        </div>
      </main>
    );
  }

  const units = await getUnits(subject.id);
  const stats = await statsOverview(subject.id);
  const students = await listStudents();

  return (
    <main className="page">
      <section className="hero" style={{ padding: "30px 32px" }}>
        <span className="eyebrow">Administration</span>
        <h1 style={{ fontSize: "clamp(27px,4vw,40px)" }}>Manage {subject.name}</h1>
        <p>
          Paste the demonstration video link for each unit and edit the primary topics shown underneath
          it. Changes go live for students as soon as you save.
        </p>
      </section>

      <div style={{ height: 26 }} />

      <div className="kpis">
        <div className="kpi">
          <b>{stats.units}</b>
          <span>Units</span>
        </div>
        <div className="kpi">
          <b>
            {stats.live}
            <small style={{ fontSize: 17, color: "#9aa8c4" }}>/{stats.videos}</small>
          </b>
          <span>Video links set</span>
        </div>
        <div className="kpi">
          <b>{stats.students}</b>
          <span>Registered students</span>
        </div>
        <div className="kpi">
          <b>{subjects.length}</b>
          <span>Subjects</span>
        </div>
      </div>

      {subjects.length > 1 && (
        <>
          <div style={{ height: 22 }} />
          <div className="video-tabs">
            {subjects.map((s) => (
              <Link
                key={s.slug}
                href={`/admin?subject=${s.slug}`}
                className={`video-tab ${s.slug === subject.slug ? "active" : ""}`}
              >
                {s.name}
              </Link>
            ))}
          </div>
        </>
      )}

      <div style={{ height: 30 }} />
      <HandbookEditor subject={subject} />

      <div style={{ height: 34 }} />
      <h2 className="section-title">Unit videos</h2>
      <p className="section-sub">One recording slot per unit is ready. Add more if a unit needs several videos.</p>

      <div className="stack">
        {units.map((u, i) => (
          <Reveal key={u.id} delay={i * 50}>
            <div className="card admin-unit">
              <header>
                <div className="unit-no" style={{ width: 40, height: 40, fontSize: 19, borderRadius: 12 }}>
                  {u.number}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontFamily: "'Barlow Condensed', Inter, sans-serif", fontSize: 20 }}>
                    {u.title}
                  </h3>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {u.primaryTools.join(" · ")}
                  </div>
                </div>
              </header>

              <div style={{ height: 14 }} />
              <div className="stack" style={{ gap: 14 }}>
                {u.videos.map((v) => (
                  <VideoEditor key={v.id} video={v} unitNumber={u.number} />
                ))}
              </div>

              <ToolDocsEditor docs={u.toolDocs} unitNumber={u.number} />

              <form action={addVideoAction} style={{ marginTop: 14 }}>
                <input type="hidden" name="unitId" value={u.id} />
                <input type="hidden" name="unitNumber" value={u.number} />
                <button className="btn btn-ghost btn-sm" type="submit">
                  + Add another video to Unit {u.number}
                </button>
              </form>
            </div>
          </Reveal>
        ))}
      </div>

      <div style={{ height: 42 }} />
      <h2 className="section-title">Registered students</h2>
      <p className="section-sub">{students.length} account{students.length === 1 ? "" : "s"}.</p>

      {students.length === 0 ? (
        <div className="card empty-state">No students have registered yet.</div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Roll number</th>
                <th>Name</th>
                <th>Videos watched</th>
                <th>Registered</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {students.map((s: any) => (
                <tr key={s.id}>
                  <td>{s.username}</td>
                  <td>{s.full_name}</td>
                  <td>{s.watched_count}</td>
                  <td>{new Date(s.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                  <td style={{ textAlign: "right" }}>
                    <form action={deleteStudentAction}>
                      <input type="hidden" name="studentId" value={s.id} />
                      <button className="btn btn-danger btn-sm" type="submit">
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
