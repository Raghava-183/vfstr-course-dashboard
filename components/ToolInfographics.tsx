"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolDoc } from "@/lib/types";
import { toImageSrc, isPdf } from "@/lib/image";

export default function ToolInfographics({ docs }: { docs: ToolDoc[] }) {
  const [zoom, setZoom] = useState<ToolDoc | null>(null);
  const [mounted, setMounted] = useState(false);
  const live = docs.filter((d) => d.imageUrl);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoom]);

  if (!live.length) return null;

  return (
    <>
      <div className="infographics">
        {live.map((d, i) => {
          const src = toImageSrc(d.imageUrl);
          const pdf = isPdf(d.imageUrl);
          return (
            <figure className="info-card" key={d.id} style={{ animationDelay: `${i * 70}ms` }}>
              <figcaption className="info-head">
                <h3 className="info-title">{d.title || d.tool}</h3>
                <span className="chip">{d.tool}</span>
              </figcaption>

              {d.caption && <p className="info-caption">{d.caption}</p>}

              {pdf ? (
                <a className="btn btn-gold btn-sm info-pdf" href={d.imageUrl!} target="_blank" rel="noopener noreferrer">
                  Open the {d.tool} infographic (PDF)
                </a>
              ) : (
                <button type="button" className="info-frame" onClick={() => setZoom(d)} title="Click to enlarge">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src!} alt={`${d.tool} infographic`} loading="lazy" />
                  <span className="info-zoom">Click to enlarge</span>
                </button>
              )}
            </figure>
          );
        })}
      </div>

      {zoom &&
        mounted &&
        createPortal(
          <div className="lightbox" onClick={() => setZoom(null)} role="dialog" aria-label={`${zoom.tool} infographic`}>
          <button type="button" className="lightbox-close" aria-label="Close">
            ✕
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={toImageSrc(zoom.imageUrl)!} alt={`${zoom.tool} infographic`} onClick={(e) => e.stopPropagation()} />
            <span className="lightbox-title">{zoom.title || zoom.tool}</span>
          </div>,
          document.body
        )}
    </>
  );
}
