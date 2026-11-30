"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { ToolDoc } from "@/lib/types";
import { saveToolDocsAction, type SaveState } from "@/app/actions/admin";

const initial: SaveState = {};

export default function ToolDocsEditor({ docs, unitNumber }: { docs: ToolDoc[]; unitNumber: number }) {
  const [state, action] = useActionState(saveToolDocsAction, initial);
  const [open, setOpen] = useState(false);
  const filled = docs.filter((d) => d.imageUrl).length;

  if (!docs.length) return null;

  return (
    <div className="tooldocs">
      <button type="button" className="tooldocs-toggle" onClick={() => setOpen((o) => !o)}>
        <span>Tool infographics for Unit {unitNumber}</span>
        <span className={`chip ${filled ? "ok" : "ghost"}`}>
          {filled} of {docs.length} added
        </span>
        <span className={`caret ${open ? "up" : ""}`} aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <form action={action} className="tooldocs-body">
          <p className="hint" style={{ marginBottom: 12 }}>
            Paste an image link for each tool. Students see the title you type, with the infographic
            under it. Google Drive links are converted automatically — set sharing to
            &ldquo;Anyone with the link&rdquo;. Leave a link empty to hide that tool.
          </p>

          {docs.map((d) => (
            <div className="tooldoc-row" key={d.id}>
              <input type="hidden" name="docId" value={d.id} />
              <span className="tooldoc-tool">{d.tool}</span>
              <input
                className="input"
                name="docTitle"
                defaultValue={d.title || d.tool}
                placeholder="Title shown to students"
                aria-label={`${d.tool} title`}
              />
              <input
                className="input"
                name="docUrl"
                defaultValue={d.imageUrl ?? ""}
                placeholder="https://… image or PDF link"
                aria-label={`${d.tool} infographic link`}
              />
              <input
                className="input"
                name="docCaption"
                defaultValue={d.caption}
                placeholder="One-line caption (optional)"
                aria-label={`${d.tool} caption`}
              />
            </div>
          ))}

          {state.error && <div className="alert err">{state.error}</div>}
          {state.ok && <div className="alert ok">Saved. Students see the infographics now.</div>}

          <Save />
        </form>
      )}
    </div>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-sm" type="submit" disabled={pending} style={{ marginTop: 12 }}>
      {pending ? "Saving…" : "Save infographics"}
    </button>
  );
}
