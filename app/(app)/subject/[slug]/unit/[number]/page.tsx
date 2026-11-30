import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/guards";
import { getSubject, getUnits } from "@/lib/db";
import UnitVideos from "@/components/UnitVideos";
import ToolInfographics from "@/components/ToolInfographics";
import Reveal from "@/components/Reveal";
import CopyButton from "@/components/CopyButton";
import type { Activity } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function UnitPage({
  params,
}: {
  params: Promise<{ slug: string; number: string }>;
}) {
  const { slug, number: numberParam } = await params;
  const number = Number(numberParam);
  const path = `/subject/${slug}/unit/${numberParam}`;
  const user = await requireUser(path);

  const subject = await getSubject(slug);
  if (!subject || !Number.isFinite(number)) notFound();

  const units = await getUnits(subject.id, user.id);
  const unit = units.find((u) => u.number === number);
  if (!unit) notFound();

  const prev = units.find((u) => u.number === number - 1);
  const next = units.find((u) => u.number === number + 1);
  const activities: Activity[] = unit.content.activities ?? [];
  const comparison = unit.content.comparison;
  const matrix = unit.content.matrix ?? [];

  return (
    <main className="page">
      <div className="crumbs">
        <Link href="/dashboard">Dashboard</Link>
        <span>/</span>
        <Link href={`/subject/${subject.slug}`}>{subject.name}</Link>
        <span>/</span>
        <strong>Unit {unit.number}</strong>
      </div>

      <section className="hero" style={{ padding: "32px 32px 30px" }}>
        <span className="eyebrow">Unit {unit.number}</span>
        <h1 style={{ fontSize: "clamp(27px,4vw,42px)" }}>{unit.title}</h1>
        <p>{unit.objective}</p>
        <div className="chips" style={{ marginTop: 20, position: "relative" }}>
          {unit.primaryTools.map((t) => (
            <span key={t} className="chip" style={{ background: "rgba(255,255,255,.16)", color: "#fff", borderColor: "rgba(255,255,255,.26)" }}>
              ★ {t}
            </span>
          ))}
          {unit.additionalTools.map((t) => (
            <span key={t} className="chip" style={{ background: "rgba(255,255,255,.07)", color: "#c9d9f3", borderColor: "rgba(255,255,255,.16)" }}>
              {t}
            </span>
          ))}
        </div>
      </section>

      <div style={{ height: 28 }} />

      <UnitVideos
        videos={unit.videos}
        unitNumber={unit.number}
        path={path}
        canTrack={user.role === "student"}
      />

      {/* ---- tool infographics ---- */}
      {unit.toolDocs.some((d) => d.imageUrl) && (
        <>
          <div style={{ height: 40 }} />
          <h2 className="section-title">Tool infographics</h2>
          <p className="section-sub">A one-page visual reference for each tool in this unit.</p>
          <ToolInfographics docs={unit.toolDocs} />
        </>
      )}

      {/* ---- classroom activities ---- */}
      {activities.length > 0 && (
        <>
          <div style={{ height: 40 }} />
          <h2 className="section-title">Classroom demonstrations &amp; activities</h2>
          <p className="section-sub">Step-by-step procedure followed in the demonstration.</p>
          <div className="stack">
            {activities.map((a, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="card panel">
                  <span className="eyebrow">{a.tools}</span>
                  <h3 style={{ marginTop: 8 }}>{a.title}</h3>
                  <ol>
                    {a.steps.map((s, j) => (
                      <li key={j}>{s}</li>
                    ))}
                  </ol>

                  {a.table && (
                    <>
                      <div style={{ height: 14 }} />
                      <div className="table-wrap">
                        <table className="data">
                          <thead>
                            <tr>
                              {a.table.head.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {a.table.body.map((row, r) => (
                              <tr key={r}>
                                {row.map((c, k) => (
                                  <td key={k}>{c}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {a.prompt && (
                    <>
                      <div style={{ height: 20 }} />
                      <div className="prompt-box">
                        <span className="tag">Sample prompt</span>
                        <CopyButton text={a.prompt} />
                        <div style={{ paddingRight: 92 }}>{a.prompt}</div>
                      </div>
                    </>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </>
      )}

      {/* ---- primary tool comparison ---- */}
      {comparison && (
        <>
          <div style={{ height: 40 }} />
          <h2 className="section-title">
            Primary tool comparison — {comparison.toolA} vs {comparison.toolB}
          </h2>
          <p className="section-sub">Used in Step 4 of the teaching methodology.</p>
          <Reveal>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th style={{ width: "22%" }}>Feature / Capability</th>
                    <th>{comparison.toolA}</th>
                    <th>{comparison.toolB}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.rows.map((r, i) => (
                    <tr key={i}>
                      <td>{r[0]}</td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </>
      )}

      {/* ---- additional tools matrix ---- */}
      {matrix.length > 0 && (
        <>
          <div style={{ height: 40 }} />
          <h2 className="section-title">Additional tools reference matrix</h2>
          <p className="section-sub">Extended lab tools covered in this unit.</p>
          <Reveal>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th style={{ width: "16%" }}>Tool</th>
                    <th style={{ width: "24%" }}>Primary category</th>
                    <th>Core classroom capabilities</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((r, i) => (
                    <tr key={i}>
                      <td>{r[0]}</td>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </>
      )}

      {/* ---- assignment ---- */}
      {unit.assignment && (
        <>
          <div style={{ height: 32 }} />
          <Reveal>
            <div className="callout">
              <h4>Student assignment — Unit {unit.number}</h4>
              <p>{unit.assignment}</p>
            </div>
          </Reveal>
        </>
      )}

      {/* ---- unit navigation ---- */}
      <div style={{ height: 34 }} />
      <div className="spread">
        {prev ? (
          <Link className="btn btn-ghost" href={`/subject/${subject.slug}/unit/${prev.number}`}>
            ← Unit {prev.number}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="btn btn-primary" href={`/subject/${subject.slug}/unit/${next.number}`}>
            Unit {next.number} →
          </Link>
        ) : (
          <Link className="btn btn-ghost" href={`/subject/${subject.slug}`}>
            Back to units
          </Link>
        )}
      </div>
    </main>
  );
}
