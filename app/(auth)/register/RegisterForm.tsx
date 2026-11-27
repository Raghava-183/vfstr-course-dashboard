"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { registerAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export default function RegisterForm() {
  const [state, action] = useActionState(registerAction, initial);

  return (
    <div className="auth-card">
      <span className="eyebrow">Student registration</span>
      <h1>Create your account</h1>
      <p className="sub">One account per student. Your roll number is your username.</p>

      <form action={action} className="stack" style={{ gap: 15 }}>
        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" className="input" required autoFocus />
        </div>

        <div className="field">
          <label htmlFor="username">Roll number</label>
          <input id="username" name="username" className="input" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" required minLength={6} />
          <span className="hint">At least 6 characters.</span>
        </div>

        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" className="input" required minLength={6} />
        </div>

        {state.error && <div className="alert err">{state.error}</div>}

        <Submit />
      </form>

      <p className="auth-switch">
        Already registered? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending} style={{ width: "100%" }}>
      {pending ? "Creating…" : "Create account"}
    </button>
  );
}
