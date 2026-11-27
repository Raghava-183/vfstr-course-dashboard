import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./auth";
import type { SessionUser } from "./types";

export async function requireUser(next = "/dashboard"): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
