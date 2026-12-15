import { MOODS } from "../../moods.js";

const colors = {
  excited: "#35c77a",
  happy: "#efb921",
  neutral: "#9aaac0",
  sad: "#6ba8fa",
  angry: "#f45e61",
  anxious: "#ac92fb",
};

export function summarize(counts) {
  const moods = MOODS.map((mood) => ({
    ...mood,
    color: colors[mood.value],
    count: counts[mood.value] ?? 0,
  }));

  const total = moods.reduce((sum, mood) => sum + mood.count, 0);
  const peak = Math.max(...moods.map((mood) => mood.count));
  const common = moods.filter((mood) => peak && mood.count === peak);

  const positive = (counts.excited ?? 0) + (counts.happy ?? 0);
  const happyRate = total ? Math.round((100 * positive) / total) : 0;

  return { moods, total, peak, common, happyRate };
}
