import Image from "next/image";

/**
 * The department header, rebuilt in CSS: angled navy wings with a white
 * trapezoid plate in the middle. Not a flat banner image.
 */
export default function ChevronHeader() {
  return (
    <header className="chev-header">
      <div className="chev-inner">
        <ChevronPlate />

        <div className="chev-side left">
          <div className="label">
            <span className="small">Department of</span>
            <span className="big">Computer Applications</span>
          </div>
          <ChipGlyph />
        </div>

        <div className="chev-logos">
          <Image
            className="mark"
            src="/vignan-logo.png"
            alt="Vignan's Foundation for Science, Technology & Research (Deemed to be University)"
            width={420}
            height={150}
            priority
          />
          <Image
            className="accred"
            src="/accreditations.png"
            alt="NIRF Rank 70, ABET accredited, NAAC Grade A+, NBA"
            width={230}
            height={135}
            priority
          />
        </div>

        <div className="chev-side right">
          <div className="label">
            <span className="small">School of</span>
            <span className="big">Computing &amp; Informatics</span>
          </div>
          <GlobeGlyph />
        </div>
      </div>

      <div className="chev-base" aria-hidden>
        <i className="l1" />
        <i className="l2" />
        <i className="l3" />
      </div>
    </header>
  );
}

/** The white centre plate: exact trapezoid plus the sky highlight on each diagonal. */
function ChevronPlate() {
  return (
    <svg className="chev-plate" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <g className="plate-wide">
        <polygon points="31.6,0 67.5,0 73.8,100 26.4,100" fill="#ffffff" />
        <line x1="31.6" y1="0" x2="26.4" y2="100" stroke="#85bbe6" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
        <line x1="67.5" y1="0" x2="73.8" y2="100" stroke="#85bbe6" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
      </g>
      <g className="plate-narrow">
        <polygon points="35,0 65,0 70,100 30,100" fill="#ffffff" />
        <line x1="35" y1="0" x2="30" y2="100" stroke="#85bbe6" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <line x1="65" y1="0" x2="70" y2="100" stroke="#85bbe6" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

function ChipGlyph() {
  return (
    <svg className="chev-glyph" viewBox="0 0 48 48" fill="none" aria-hidden>
      <rect x="14" y="14" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <rect x="20.5" y="20.5" width="7" height="7" rx="1.6" fill="currentColor" opacity=".55" />
      {[19, 24, 29].map((p) => (
        <g key={p} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={`M${p} 14 V7`} />
          <path d={`M${p} 34 V41`} />
          <path d={`M14 ${p} H7`} />
          <path d={`M34 ${p} H41`} />
        </g>
      ))}
      <circle cx="7" cy="7" r="2" fill="currentColor" />
      <circle cx="41" cy="41" r="2" fill="currentColor" />
    </svg>
  );
}

function GlobeGlyph() {
  return (
    <svg className="chev-glyph" viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="22" r="13" stroke="currentColor" strokeWidth="2.2" />
      <ellipse cx="24" cy="22" rx="5.6" ry="13" stroke="currentColor" strokeWidth="1.7" />
      <path d="M11.5 18h25M11.5 26h25" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M30 32l7 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
