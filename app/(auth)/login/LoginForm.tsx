"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export default function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(loginAction, initial);

  return (
    <div className="auth-card">
      <span className="eyebrow">Agentic Tools</span>
      <h1>Sign in</h1>
      <p className="sub">
        Students use their roll number. Faculty administrators use the admin username issued by the
        department.
      </p>

      <form action={action} className="stack" style={{ gap: 16 }}>
        <input type="hidden" name="next" value={next} />

        <div className="field">
          <label htmlFor="username">Roll number / Username</label>
          <input id="username" name="username" className="input" autoComplete="username" required autoFocus />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            className="input"
            autoComplete="current-password"
            required
          />
        </div>

        {state.error && <div className="alert err">{state.error}</div>}

        <Submit />
      </form>

      <p className="auth-switch">
        New student? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}
