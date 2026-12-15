import DiaryCover from "../components/DiaryCover/DiaryCover";
import { diaryStamp } from "../moods";
import { Search, Globe, Lock, BookOpen } from "lucide-react";
import { useDiary } from "../contexts/DiaryContext";
export const date = (value) =>
  new Date(value).toLocaleDateString("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
export default function Collection() {
  const {
    entries,
    personal,
    page,
    setPage,
    pagination,
    find,
    filter,
    setFilter,
    error,
    reload,
  } = useDiary();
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
      <div className="tools">
        <form
          className="input"
          onSubmit={(e) => {
            e.preventDefault();
            find(e.target.keyword.value);
          }}
        >
          <input
            type="search"
            name="keyword"
            maxLength={150}
            aria-label="Tìm nhật ký"
            placeholder="Tìm trong nhật ký…"
            onChange={(e) => {
              if (!e.target.value) find("");
            }}
          />
          <button aria-label="Tìm kiếm">
            <Search />
          </button>
        </form>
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
      {error ? (
        <p role="alert">
          {error} <button onClick={reload}>Thử lại</button>
        </p>
      ) : !entries ? (
        <p>Đang tải…</p>
      ) : !entries.length ? (
        <div className="centered">
          <BookOpen />
          <p>Chưa có nhật ký nào ở đây.</p>
          {personal && <a href="#new">Viết nhật ký</a>}
        </div>
      ) : (
        <div className="grid">
          {entries.map((item) => (
            <a key={item._id} href={"#read/" + item._id}>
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
            </a>
          ))}
        </div>
      )}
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
