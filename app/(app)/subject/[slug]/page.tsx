import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/guards";
import { getSubject, getUnits } from "@/lib/db";
import TiltCard from "@/components/TiltCard";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(`/subject/${slug}`);
  const subject = await getSubject(slug);
  if (!subject) notFound();

  const units = await getUnits(subject.id, user.id);
  const live = units.reduce((n, u) => n + u.videos.filter((v) => v.url).length, 0);
  const total = units.reduce((n, u) => n + u.videos.length, 0);
  const watched = units.reduce((n, u) => n + u.videos.filter((v) => v.watched).length, 0);

  return (
    <main className="page">
      <div className="crumbs">
        <Link href="/dashboard">Dashboard</Link>
        <span>/</span>
        <strong>{subject.name}</strong>
      </div>

      <section className="hero">
        <span className="eyebrow">{subject.code} · Course</span>
        <h1>{subject.name}</h1>
        <p>{subject.tagline}</p>
        <div className="stat-strip">
          <div className="stat">
            <b>{units.length}</b>
            <span>Units</span>
          </div>
          <div className="stat">
            <b>
              {live}
              <small style={{ fontSize: 16, opacity: 0.55 }}>/{total}</small>
            </b>
            <span>Videos live</span>
          </div>
          {user.role === "student" && (
            <div className="stat">
              <b>{watched}</b>
              <span>You watched</span>
            </div>
          )}
        </div>
      </section>

      <div style={{ height: 30 }} />

      <h2 className="section-title">Units</h2>
      <p className="section-sub">
        Each unit holds its demonstration video and the primary topics discussed in that recording.
      </p>

      <div className="grid-units">
        {units.map((u, i) => {
          const hasVideo = u.videos.some((v) => v.url);
          const topicCount = u.videos.reduce((n, v) => n + v.topics.length, 0);
          return (
            <Reveal key={u.id} delay={i * 70}>
              <TiltCard href={`/subject/${subject.slug}/unit/${u.number}`} className="unit-card">
                <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div className="unit-no">{u.number}</div>
                  <span className={`chip ${hasVideo ? "ok" : "wait"}`}>
                    {hasVideo ? "Video available" : "Awaiting link"}
                  </span>
                </div>

                <h3 className="unit-title">{u.title}</h3>
                <p className="unit-app">{u.application}</p>

                <div className="chips">
                  {u.primaryTools.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                  {u.additionalTools.slice(0, 2).map((t) => (
                    <span className="chip ghost" key={t}>
                      {t}
                    </span>
                  ))}
                  {u.additionalTools.length > 2 && (
                    <span className="chip ghost">+{u.additionalTools.length - 2}</span>
                  )}
                </div>

                <div className="unit-foot">
                  <span>{topicCount} topics</span>
                  <span className="go">
                    Open unit <Arrow />
                  </span>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>

      {subject.methodology.length > 0 && (
        <>
          <div style={{ height: 42 }} />
          <h2 className="section-title">Five-step teaching methodology</h2>
          <p className="section-sub">The delivery framework followed in every unit.</p>
          <div className="steps">
            {subject.methodology.map((m, i) => (
              <Reveal key={m.step} delay={i * 60}>
                <div className="step-card">
                  <div className="num">{String(m.step).padStart(2, "0")}</div>
                  <h4>{m.title}</h4>
                  <p>{m.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </>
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
