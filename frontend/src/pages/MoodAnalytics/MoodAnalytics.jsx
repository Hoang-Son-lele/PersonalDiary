import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useRequest } from "../../hooks/useRequest";
import { diaries } from "../../services/api";

import { summarize } from "./summary";
import MoodBars from "./MoodBars";
import MoodDistribution from "./MoodDistribution";
import "./analytics.css";

function MonthPicker({ date, onChange }) {
  function shift(offset) {
    onChange(new Date(date.getFullYear(), date.getMonth() + offset, 1));
  }

  return (
    <div className="month-picker">
      <button aria-label="Tháng trước" onClick={() => shift(-1)}>
        <ChevronLeft />
      </button>

      <strong aria-live="polite">
        Tháng {date.getMonth() + 1}/{date.getFullYear()}
      </strong>

      <button aria-label="Tháng sau" onClick={() => shift(1)}>
        <ChevronRight />
      </button>
    </div>
  );
}

function MonthlyReport({ month }) {
  const { data, error, reload } = useRequest(
    () => diaries.moodCounts(month),
    [month],
  );

  if (error) {
    return (
      <p role="alert">
        {error} <button onClick={reload}>Thử lại</button>
      </p>
    );
  }

  if (!data) return <p role="status">Đang tải thống kê…</p>;

  const { moods, total, peak, common, happyRate } = summarize(data);

  if (!total) {
    return (
      <div className="mood-empty">
        <p>Tháng này chưa có nhật ký ghi lại cảm xúc.</p>
        <Link to="/new">Viết nhật ký</Link>
      </div>
    );
  }

  return (
    <>
      <dl className="mood-totals">
        <div>
          <dt>Số bài có cảm xúc</dt>
          <dd>{total}</dd>
        </div>

        <div title="Gồm Rất vui và Vui vẻ">
          <dt>Tỷ lệ vui</dt>
          <dd>{happyRate}%</dd>
        </div>

        <div>
          <dt>Phổ biến nhất</dt>
          <dd>
            {common.map(({ value, label, emoji }) => (
              <span key={value} role="img" aria-label={label} title={label}>
                {emoji}
              </span>
            ))}
          </dd>
        </div>
      </dl>

      <MoodBars moods={moods} peak={peak} />

      <MoodDistribution moods={moods} total={total} />
    </>
  );
}

export default function MoodAnalytics() {
  const [date, setDate] = useState(() => new Date());
  const month = date.toLocaleDateString("sv-SE").slice(0, 7);

  return (
    <article className="analytics">
      <div className="analytics-heading">
        <h1>Thống kê tâm trạng</h1>
        <MonthPicker date={date} onChange={setDate} />
      </div>

      <MonthlyReport key={month} month={month} />
    </article>
  );
}
