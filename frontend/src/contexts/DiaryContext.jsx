import { createContext, useContext, useState } from "react";
import { diaries } from "../services/api";
import { useRequest } from "../hooks/useRequest";
const DiaryContext = createContext(null);
export const useDiary = () => useContext(DiaryContext);
export function DiaryProvider({ personal, children }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const result = useRequest(
    () => (personal ? diaries.mine() : diaries.discover(search, page)),
    [personal, personal ? "" : search, page],
  );
  const entries = personal
    ? result.data?.filter(
        (item) =>
          (!filter || String(item.isPublic) === filter) &&
          [item.title, item.content].some((value) =>
            value.toLowerCase().includes(search.toLowerCase()),
          ),
      )
    : result.data;
  return (
    <DiaryContext.Provider
      value={{
        ...result,
        entries,
        personal,
        filter,
        setFilter,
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
