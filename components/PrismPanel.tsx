"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { PrismUnit } from "@/lib/db";
import { toImageSrc, isPdf } from "@/lib/image";

export default function PrismPanel({
  units,
  currentUnit,
  currentSlug,
  onClose,
}: {
  units: PrismUnit[];
  currentUnit: number | null;
  currentSlug: string | null;
  onClose: () => void;
}) {
  const scoped = currentSlug ? units.filter((u) => u.subjectSlug === currentSlug) : units;
  const list = scoped.length ? scoped : units;

  const startIndex = Math.max(
    0,
    list.findIndex((u) => u.unitNumber === currentUnit)
  );
  const [active, setActive] = useState(startIndex);
  const [zoom, setZoom] = useState<{ src: string; title: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (zoom) setZoom(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoom, onClose]);

  if (!mounted) return null;

  const unit = list[active] ?? list[0];

  return createPortal(
    <div className="prism-overlay" onClick={onClose} role="dialog" aria-label="Tool infographics">
      <div className="prism-sheet" onClick={(e) => e.stopPropagation()}>
        <header className="prism-head">
          <div>
            <strong>Prism</strong>
            <span>Visual one-pager for every tool</span>
          </div>
          <button type="button" className="chat-icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        {list.length > 1 && (
          <div className="prism-tabs">
            {list.map((u, i) => (
              <button
                key={`${u.subjectSlug}-${u.unitNumber}`}
                type="button"
                className={`video-tab ${i === active ? "active" : ""}`}
                onClick={() => setActive(i)}
              >
                Unit {u.unitNumber}
                <span className="prism-count">{u.items.length}</span>
              </button>
            ))}
          </div>
        )}

        <div className="prism-body">
          <p className="prism-unit-title">
            Unit {unit.unitNumber} — {unit.unitTitle}
          </p>

          <div className="infographics">
            {unit.items.map((d, i) => {
              const src = toImageSrc(d.imageUrl)!;
              const pdf = isPdf(d.imageUrl);
              return (
                <figure className="info-card" key={d.id} style={{ animationDelay: `${i * 60}ms` }}>
                  <figcaption className="info-head">
                    <h3 className="info-title">{d.title}</h3>
                    <span className="chip">{d.tool}</span>
                  </figcaption>

                  {d.caption && <p className="info-caption">{d.caption}</p>}

                  {pdf ? (
                    <a className="btn btn-gold btn-sm info-pdf" href={d.imageUrl} target="_blank" rel="noopener noreferrer">
                      Open the {d.tool} infographic (PDF)
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="info-frame"
                      onClick={() => setZoom({ src, title: d.title })}
                      title="Click to enlarge"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`${d.tool} infographic`} loading="lazy" />
                      <span className="info-zoom">Click to enlarge</span>
                    </button>
                  )}
                </figure>
              );
            })}
          </div>
        </div>
      </div>

      {zoom && (
        <div className="lightbox" onClick={(e) => { e.stopPropagation(); setZoom(null); }}>
          <button type="button" className="lightbox-close" aria-label="Close">
            ✕
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom.src} alt={zoom.title} onClick={(e) => e.stopPropagation()} />
          <span className="lightbox-title">{zoom.title}</span>
        </div>
      )}
    </div>,
    document.body
  );
}
