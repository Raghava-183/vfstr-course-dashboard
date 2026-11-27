export default function Background() {
  return (
    <div className="bg-stage" aria-hidden>
      <div className="orb a" />
      <div className="orb b" />
      <div className="orb c" />
      <div className="cube-field">
        {["c1", "c2", "c3"].map((c) => (
          <div key={c} className={`cube ${c}`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
