import { useRef } from "react";
import { Link } from "react-router-dom";
import DiaryCover from "../components/DiaryCover/DiaryCover";
import { diaryStamp, MOODS } from "../moods";
import { Search, Globe, Lock, BookOpen } from "lucide-react";
import { useDiary } from "../contexts/DiaryContext";
// Định dạng ngày hiển thị theo tiếng Việt
export const date = (value) =>
  new Date(value).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Trang tổng quan danh sách nhật ký (dùng chung cho "Nhật ký của tôi" và "Khám phá")
export default function Collection() {
  const keywordRef = useRef(null);
  const {
    entries,
    totalCount,
    personal,
    page,
    setPage,
    pagination,
    search,
    find,
    filter,
    setFilter,
    mood,
    setMood,
    error,
    reload,
  } = useDiary();
  const hasFilter = Boolean(search || mood || (personal && filter));
  function clearFilters() {
    if (keywordRef.current) keywordRef.current.value = "";
    find("");
    setFilter("");
    setMood("");
  }
  return (
    <>
      <div className="banner">
        <h1>{personal ? "Nhật ký của tôi" : "Khám phá"}</h1>
        <p>
          {personal
            ? "Những ngày đã qua, những điều còn nhớ."
            : "Những trang nhật ký được mọi người chia sẻ."}
        </p>
      </div>
      {/* Thanh tìm kiếm và bộ lọc */}
      <div className="tools">
        <form
          className="input"
          onSubmit={(e) => {
            e.preventDefault();
            find(e.target.keyword.value);
          }}
        >
          <input
            ref={keywordRef}
            type="search"
            name="keyword"
            maxLength={150}
            aria-label="Tìm nhật ký"
            placeholder={
              personal
                ? "Tìm trong nhật ký…"
                : "Tìm tiêu đề, nội dung hoặc tác giả…"
            }
            onChange={(e) => {
              if (!e.target.value) find("");
            }}
          />
          <button aria-label="Tìm kiếm">
            <Search />
          </button>
        </form>
        <div className="tool-filters">
          <select
            aria-label="Lọc cảm xúc"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          >
            <option value="">Tất cả cảm xúc</option>
            {MOODS.map(({ value, label, emoji }) => (
              <option key={value} value={value}>
                {emoji} {label}
              </option>
            ))}
          </select>
          {personal && (
            <select
              aria-label="Lọc bài"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Tất cả</option>
              <option value="false">Riêng tư</option>
              <option value="true">Công khai</option>
            </select>
          )}
        </div>
      </div>
      {!error && entries && (
        <p className="results-count">
          {hasFilter ? `Tìm thấy ${totalCount} nhật ký` : `${totalCount} nhật ký`}
        </p>
      )}
      {/* Danh sách bài viết hoặc trạng thái lỗi / trống */}
      {error ? (
        <p role="alert">
          {error} <button onClick={reload}>Thử lại</button>
        </p>
      ) : !entries ? (
        <p>Đang tải…</p>
      ) : !entries.length ? (
        <div className="empty-state">
          <BookOpen />
          <p>
            {hasFilter
              ? "Không tìm thấy nhật ký phù hợp."
              : "Chưa có nhật ký nào ở đây."}
          </p>
          {hasFilter ? (
            <button type="button" onClick={clearFilters}>
              Xóa bộ lọc
            </button>
          ) : (
            personal && <Link to="/new">Viết nhật ký</Link>
          )}
        </div>
      ) : (
        <div className="grid">
          {entries.map((item) => (
            <Link key={item._id} to={"/read/" + item._id}>
              <DiaryCover entry={item} small />

              <small>{diaryStamp(item)}</small>
              <h2>{item.title}</h2>
              <p>{item.content}</p>
              <small>
                {item.isPublic ? <Globe /> : <Lock />}
                {personal
                  ? item.isPublic
                    ? "Công khai"
                    : "Riêng tư"
                  : item.userId?.fullName}
              </small>
            </Link>
          ))}
        </div>
      )}
      {/* Thanh phân trang (chỉ hiện khi có nhiều hơn 1 trang) */}
      {pagination?.totalPages > 1 && (
        <footer>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Trang trước
          </button>
          {page} / {pagination.totalPages}
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Trang sau
          </button>
        </footer>
      )}
    </>
  );
}
