function ringGradient(moods, total) {
  let offset = 0;

  const segments = moods.map(({ color, count }) => {
    const start = offset;
    offset += (100 * count) / total;

    return color + " " + start + "% " + offset + "%";
  });

  return "conic-gradient(" + segments.join(", ") + ")";
}

export default function MoodDistribution({ moods, total }) {
  return (
    <section className="mood-distribution">
      <h2>Phân bố cảm xúc</h2>

      <div
        className="mood-ring"
        aria-hidden="true"
        style={{ background: ringGradient(moods, total) }}
      >
        <div>
          <strong>{total}</strong>
          bài
        </div>
      </div>

      <ul>
        {moods.map(({ value, label, color, count }) => (
          <li key={value}>
            <span style={{ background: color }} />
            {label}
            <small>{count} bài</small>
            <strong>{Math.round((100 * count) / total)}%</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
