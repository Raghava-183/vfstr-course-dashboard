"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth";
import { findUser, createStudent } from "@/lib/db";

export type AuthState = { error?: string };

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!username || !password) return { error: "Enter your username and password." };

  let user;
  try {
    user = await findUser(username);
  } catch {
    return { error: "Cannot reach the database. Check the Postgres environment variables." };
  }
  if (!user) return { error: "No account found with that username." };

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return { error: "That password is not correct." };

  await createSession({
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role,
  });

  redirect(user.role === "admin" ? "/admin" : next);
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!fullName || !username || !password) return { error: "Fill in every field." };
  if (username.length < 3) return { error: "Roll number must be at least 3 characters." };
  if (password.length < 6) return { error: "Choose a password of at least 6 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  try {
    const existing = await findUser(username);
    if (existing) return { error: "That roll number is already registered. Sign in instead." };

    const hash = await bcrypt.hash(password, 10);
    const user = await createStudent(username, hash, fullName);
    await createSession({ id: user.id, username: user.username, fullName: user.full_name, role: "student" });
  } catch (e: any) {
    if (String(e?.message || "").includes("duplicate key")) {
      return { error: "That roll number is already registered." };
    }
    return { error: "Cannot reach the database. Check the Postgres environment variables." };
  }

  redirect("/dashboard");
}
