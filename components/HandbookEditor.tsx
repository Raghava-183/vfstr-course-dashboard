"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveHandbookAction, type SaveState } from "@/app/actions/admin";
import type { Subject } from "@/lib/types";

const initial: SaveState = {};

export default function HandbookEditor({ subject }: { subject: Subject }) {
  const [state, action] = useActionState(saveHandbookAction, initial);
  const [url, setUrl] = useState(subject.handbookUrl ?? "");

  return (
    <form action={action} className="card panel">
      <input type="hidden" name="subjectId" value={subject.id} />

      <div className="spread" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Student handbook</h3>
        <span className={`chip ${url ? "ok" : "wait"}`}>
          {url ? "Button is live" : "Button hidden"}
        </span>
      </div>

      <p style={{ marginTop: 0 }}>
        Paste a link and a highlighted button appears above the Ask Vidya bubble on every student
        page. Leave it empty to hide the button.
      </p>

      <div className="stack" style={{ gap: 12 }}>
        <div className="field">
          <label htmlFor="handbookUrl">Handbook link</label>
          <input
            id="handbookUrl"
            name="handbookUrl"
            className="input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/…/view"
          />
          <span className="hint">
            A Google Drive PDF, a OneDrive link or any public URL. Set Drive sharing to
            &ldquo;Anyone with the link&rdquo; so students can open it.
          </span>
        </div>

        <div className="field">
          <label htmlFor="handbookLabel">Button text</label>
          <input
            id="handbookLabel"
            name="handbookLabel"
            className="input"
            defaultValue={subject.handbookLabel}
            placeholder="Student Handbook"
          />
        </div>

        {state.error && <div className="alert err">{state.error}</div>}
        {state.ok && <div className="alert ok">Saved. Students see it straight away.</div>}

        <Save />
      </div>
    </form>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary btn-sm" type="submit" disabled={pending} style={{ justifySelf: "start" }}>
      {pending ? "Saving…" : "Save handbook link"}
    </button>
  );
}
