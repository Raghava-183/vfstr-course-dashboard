"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";

/**
 * Card that tips towards the pointer in real 3D and carries a moving glare.
 * Falls back to a plain card when the visitor prefers reduced motion.
 */
export default function TiltCard({
  href,
  className = "",
  children,
  max = 9,
}: {
  href?: string;
  className?: string;
  children: ReactNode;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const reduced = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function move(e: React.MouseEvent) {
    const el = ref.current;
    if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(1100px) rotateY(${(px - 0.5) * max * 2}deg) rotateX(${
      (0.5 - py) * max * 2
    }deg) translateY(-6px) scale(1.012)`;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  }

  function leave() {
    const el = ref.current;
    if (el) el.style.transform = "";
  }

  const body = (
    <div ref={ref} className={`card ${className}`} onMouseMove={move} onMouseLeave={leave}>
      <span className="glare" aria-hidden />
      {children}
    </div>
  );

  return href ? (
    <Link href={href} className="tilt-scene" style={{ display: "block" }}>
      {body}
    </Link>
  ) : (
    <div className="tilt-scene">{body}</div>
  );
}
