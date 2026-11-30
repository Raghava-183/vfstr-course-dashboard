"use client";

import { useState, useTransition } from "react";
import type { Video } from "@/lib/types";
import { toEmbed } from "@/lib/video";
import { toggleWatched } from "@/app/actions/progress";

export default function UnitVideos({
  videos,
  unitNumber,
  path,
  canTrack,
}: {
  videos: Video[];
  unitNumber: number;
  path: string;
  canTrack: boolean;
}) {
  const [activeId, setActiveId] = useState(videos[0]?.id ?? 0);
  const [pending, start] = useTransition();
  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  if (!active) {
    return (
      <div className="video-shell">
        <div className="video-empty">
          <div className="ring">
            <PlayIcon />
          </div>
          <h3>No video added for this unit yet</h3>
          <p>An administrator has not created a recording slot for Unit {unitNumber}.</p>
        </div>
      </div>
    );
  }

  const embed = toEmbed(active.url);

  return (
    <div>
      {videos.length > 1 && (
        <div className="video-tabs">
          {videos.map((v, i) => (
            <button
              key={v.id}
              className={`video-tab ${v.id === activeId ? "active" : ""}`}
              onClick={() => setActiveId(v.id)}
              type="button"
            >
              {v.title || `Video ${i + 1}`}
              {v.url ? "" : " · pending"}
            </button>
          ))}
        </div>
      )}

      <div className="video-shell">
        {embed && embed.kind === "iframe" && (
          <iframe
            className="video-frame"
            src={embed.src}
            title={active.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}

        {embed && embed.kind === "file" && (
          <div className="video-frame">
            <video src={embed.src} controls playsInline />
          </div>
        )}

        {embed && embed.kind === "unknown" && (
          <div className="video-empty">
            <div className="ring">
              <PlayIcon />
            </div>
            <h3>This video opens in a new tab</h3>
            <p>
              {embed.hint ??
                "This is not a recognised YouTube, Google Drive, Vimeo or direct video link."}
            </p>
            <a className="btn btn-gold btn-sm" href={embed.src} target="_blank" rel="noopener noreferrer">
              Open the video in a new tab
            </a>
          </div>
        )}

        {!embed && (
          <div className="video-empty">
            <div className="ring">
              <PlayIcon />
            </div>
            <h3>Video link not uploaded yet</h3>
            <p>
              The demonstration recording for Unit {unitNumber} will appear here once a faculty
              administrator adds the link. The topics covered are listed below.
            </p>
          </div>
        )}

        <div className="video-bar">
          <div>
            <h2>{active.title || `Unit ${unitNumber} — Demonstration`}</h2>
            <div className="meta">
              {embed ? `${embed.provider} · ${active.topics.length} topics covered` : `${active.topics.length} topics planned`}
            </div>
          </div>

          {canTrack && active.url && (
            <button
              type="button"
              className={`btn btn-sm ${active.watched ? "btn-gold" : "btn-ghost"}`}
              disabled={pending}
              onClick={() => start(() => void toggleWatched(active.id, !active.watched, path))}
            >
              {active.watched ? "✓ Marked as watched" : "Mark as watched"}
            </button>
          )}
        </div>
      </div>

      {/* ---- primary topics discussed in the video ---- */}
      <div style={{ height: 26 }} />
      <h2 className="section-title">Primary topics discussed in this video</h2>
      <p className="section-sub">
        {active.description
          ? active.description
          : "What the recording covers, in the order it is demonstrated."}
      </p>

      {active.topics.length === 0 ? (
        <div className="card empty-state">No topics listed for this video yet.</div>
      ) : (
        <div className="topics">
          {active.topics.map((t, i) => (
            <div className="topic" key={t.id} style={{ animationDelay: `${i * 55}ms` }}>
              <span className="n" aria-hidden />
              <span className="txt">{t.label}</span>
              {t.tool && <span className="tool">{t.tool}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M9 7.5v9l7.5-4.5L9 7.5z" fill="currentColor" />
    </svg>
  );
}
