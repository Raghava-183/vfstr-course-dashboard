"use client";

import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { Video } from "@/lib/types";
import { toEmbed } from "@/lib/video";
import { saveVideoAction, deleteVideoAction, type SaveState } from "@/app/actions/admin";

const initial: SaveState = {};

export default function VideoEditor({ video, unitNumber }: { video: Video; unitNumber: number }) {
  const [state, action] = useActionState(saveVideoAction, initial);
  const [url, setUrl] = useState(video.url ?? "");
  const [topics, setTopics] = useState(
    video.topics.length ? video.topics.map((t) => ({ label: t.label, tool: t.tool })) : [{ label: "", tool: "" }]
  );

  const embed = toEmbed(url);

  return (
    <form action={action} className="vid-row">
      <input type="hidden" name="videoId" value={video.id} />

      <div className="spread">
        <strong style={{ fontSize: 13.5 }}>{video.title || `Unit ${unitNumber} video`}</strong>
        <span className={`chip ${url ? "ok" : "wait"}`}>{url ? embed?.provider ?? "Link set" : "No link yet"}</span>
      </div>

      <div className="field">
        <label>Video title</label>
        <input className="input" name="title" defaultValue={video.title} placeholder={`Unit ${unitNumber} — Core Demonstration`} />
      </div>

      <div className="field">
        <label>Video link</label>
        <input
          className="input"
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…  or a Drive / Vimeo / SharePoint embed code"
        />
        <span className="hint">
          {url
            ? embed?.kind === "unknown"
              ? embed.hint ?? "This link will open in a new tab — it cannot play inside the page."
              : `Recognised as ${embed?.provider}. It will play inside the page.`
            : "YouTube, Google Drive, Vimeo, a SharePoint/Stream embed code, or a direct .mp4 link."}
        </span>
      </div>

      <div className="field">
        <label>Short description (optional)</label>
        <input className="input" name="description" defaultValue={video.description} placeholder="One line shown above the topic list" />
      </div>

      <div className="field">
        <label>Primary topics discussed in this video</label>
        <div className="stack" style={{ gap: 8 }}>
          {topics.map((t, i) => (
            <div className="topic-edit" key={i}>
              <input
                className="input"
                name="topicLabel"
                value={t.label}
                placeholder={`Topic ${i + 1}`}
                onChange={(e) => {
                  const copy = [...topics];
                  copy[i] = { ...copy[i], label: e.target.value };
                  setTopics(copy);
                }}
              />
              <div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                <input
                  className="input"
                  name="topicTool"
                  value={t.tool}
                  placeholder="Tool"
                  onChange={(e) => {
                    const copy = [...topics];
                    copy[i] = { ...copy[i], tool: e.target.value };
                    setTopics(copy);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-label="Remove topic"
                  onClick={() => setTopics(topics.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ justifySelf: "start", marginTop: 4 }}
          onClick={() => setTopics([...topics, { label: "", tool: "" }])}
        >
          + Add topic
        </button>
      </div>

      {state.error && <div className="alert err">{state.error}</div>}
      {state.ok && <div className="alert ok">Saved. The change is live for students.</div>}

      <div className="row" style={{ justifyContent: "space-between" }}>
        <Save />
        <button
          type="submit"
          className="btn btn-danger btn-sm"
          formAction={deleteVideoAction}
          formNoValidate
        >
          Delete this video
        </button>
      </div>
    </form>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-sm" type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save video & topics"}
    </button>
  );
}
