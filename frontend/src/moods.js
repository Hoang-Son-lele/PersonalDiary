export const MOODS = [
  { value: "excited", label: "Rất vui", emoji: "🤩" },
  { value: "happy", label: "Vui vẻ", emoji: "😊" },
  { value: "neutral", label: "Bình thường", emoji: "😐" },
  { value: "sad", label: "Buồn", emoji: "😢" },
  { value: "angry", label: "Tức giận", emoji: "😡" },
  { value: "anxious", label: "Lo lắng", emoji: "😰" },
];

export function diaryStamp(entry) {
  const mood = MOODS.find((m) => m.value === entry.mood);
  const day = new Date(entry.diaryDate || entry.createdAt);
  return [
    mood?.emoji,
    day.toLocaleDateString("vi-VN", entry.diaryDate ? { timeZone: "UTC" } : {}),
  ]
    .filter(Boolean)
    .join(" ");
}
