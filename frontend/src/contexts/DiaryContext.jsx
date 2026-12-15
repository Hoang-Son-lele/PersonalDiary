import { createContext, useContext, useState } from "react";
import { diaries } from "../services/api";
import { useRequest } from "../hooks/useRequest";
const DiaryContext = createContext(null);
export const useDiary = () => useContext(DiaryContext);

// Quản lý state tìm kiếm, lọc cảm xúc/trạng thái và phân trang cho danh sách nhật ký
export function DiaryProvider({ personal, children }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [mood, setMood] = useState("");
  const [page, setPage] = useState(1);

  // Trang cá nhân tải toàn bộ bài của mình; trang Khám phá gọi API phân trang theo search/mood
  const result = useRequest(
    () => (personal ? diaries.mine() : diaries.discover(search, page, mood)),
    [personal, personal ? "" : search, personal ? "" : mood, page],
  );

  // Trang cá nhân lọc trực tiếp trên client theo trạng thái, cảm xúc và từ khóa
  const entries = personal
    ? result.data?.filter(
        (item) =>
          (!filter || String(item.isPublic) === filter) &&
          (!mood || item.mood === mood) &&
          [item.title, item.content].some((value) =>
            value.toLowerCase().includes(search.toLowerCase()),
          ),
      )
    : result.data;

  const totalCount = personal
    ? entries?.length ?? 0
    : result.pagination?.total ?? 0;
  return (
    <DiaryContext.Provider
      value={{
        ...result,
        entries,
        totalCount,
        personal,
        filter,
        setFilter,
        mood,
        setMood: (value) => {
          setPage(1);
          setMood(value);
        },
        page,
        setPage,
        search,
        find: (value) => {
          setPage(1);
          setSearch(value.trim());
        },
      }}
    >
      {children}
    </DiaryContext.Provider>
  );
}
