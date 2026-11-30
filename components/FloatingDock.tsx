"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import ChatWidget from "./ChatWidget";
import PrismPanel from "./PrismPanel";
import type { PrismUnit } from "@/lib/db";

export type SubjectLink = {
  slug: string;
  name: string;
  handbookUrl: string | null;
  handbookLabel: string;
};

/** The stack of floating buttons: Prism, the handbook, and Ask Vidya. */
export default function FloatingDock({
  subjects = [],
  prism = [],
}: {
  subjects?: SubjectLink[];
  prism?: PrismUnit[];
}) {
  const pathname = usePathname();
  const [chatOpen, setChatOpen] = useState(false);
  const [prismOpen, setPrismOpen] = useState(false);

  const currentSubject = subjects.find((s) => pathname?.startsWith(`/subject/${s.slug}`));
  const handbook =
    (currentSubject?.handbookUrl ? currentSubject : undefined) ?? subjects.find((s) => s.handbookUrl);

  const unitMatch = pathname?.match(/\/subject\/([^/]+)\/unit\/(\d+)/);
  const currentUnit = unitMatch ? Number(unitMatch[2]) : null;
  const currentSlug = unitMatch ? unitMatch[1] : currentSubject?.slug ?? null;

  const busy = chatOpen || prismOpen;

  return (
    <>
      <div className="dock">
        {prism.length > 0 && !busy && (
          <button type="button" className="prism-btn" onClick={() => setPrismOpen(true)}>
            <PrismIcon />
            <span>Prism</span>
          </button>
        )}

        {handbook?.handbookUrl && !busy && (
          <a
            className="handbook-btn"
            href={handbook.handbookUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <BookIcon />
            <span>{handbook.handbookLabel}</span>
          </a>
        )}

        {!prismOpen && <ChatWidget open={chatOpen} setOpen={setChatOpen} />}
      </div>

      {prismOpen && (
        <PrismPanel
          units={prism}
          currentUnit={currentUnit}
          currentSlug={currentSlug}
          onClose={() => setPrismOpen(false)}
        />
      )}
    </>
  );
}

function PrismIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3L3 19h18L12 3z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M3.4 13.4h17.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".85" />
      <path d="M12 3v16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5v-15z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M19 18v3H6.5A2.5 2.5 0 014 18.5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M8 7.5h7M8 11h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
