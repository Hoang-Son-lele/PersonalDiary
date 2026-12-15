export default function MoodBars({ moods, peak }) {
  const step = Math.ceil(peak / 4);
  const maximum = step * Math.min(4, peak);

  const ticks = Array.from(
    { length: maximum / step + 1 },
    (_, index) => maximum - index * step,
  );

  return (
    <div className="mood-bars" aria-hidden="true">
      <div className="mood-grid">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      {moods.map(({ value, count, color, emoji, label }) => (
        <div key={value} className="mood-column">
          <div
            className="mood-bar"
            style={{ height: (100 * count) / maximum + "%", background: color }}
          >
            <strong>{count}</strong>
          </div>

          <div className="mood-caption">
            <span>{emoji}</span>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
