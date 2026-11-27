"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/types";

export default function Navbar({ user, subjects }: { user: SessionUser; subjects: { slug: string; name: string }[] }) {
  const path = usePathname();
  const initials = (user.fullName || user.username)
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="nav-links">
          <Link className={`nav-link ${path === "/dashboard" ? "active" : ""}`} href="/dashboard">
            Overview
          </Link>
          {subjects.map((s) => (
            <Link
              key={s.slug}
              className={`nav-link ${path.startsWith(`/subject/${s.slug}`) ? "active" : ""}`}
              href={`/subject/${s.slug}`}
            >
              {s.name}
            </Link>
          ))}
          {user.role === "admin" && (
            <Link className={`nav-link ${path.startsWith("/admin") ? "active" : ""}`} href="/admin">
              Admin
            </Link>
          )}
        </div>

        <div className="nav-user">
          <div style={{ textAlign: "right" }}>
            <div className="nav-name">{user.fullName || user.username}</div>
            <div className="nav-role">{user.role}</div>
          </div>
          <div className="avatar">{initials}</div>
          <form action="/api/logout" method="post">
            <button className="btn btn-ghost btn-sm" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
