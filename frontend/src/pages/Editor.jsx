import { useState } from "react";

import CoverPicker from "../components/DiaryCover/CoverPicker";
import { MOODS } from "../moods";
import { diaries } from "../services/api";
import { useNotify } from "../contexts/NotifyContext";
import { useAction } from "../hooks/useRequest";

export default function Editor({ entry, onCancel }) {
  const { toast } = useNotify();
  const { run, busy, error } = useAction();

  // undefined giữ ảnh hiện tại, null gỡ ảnh, File thay ảnh.
  const [cover, setCover] = useState();

  function submit(e) {
    e.preventDefault();
    const { title, content, isPublic, mood, diaryDate } = e.target.elements;
    const data = {
      cover,
      removeCover: cover === null,
      title: title.value.trim(),
      content: content.value.trim(),
      mood: mood.value,
      diaryDate: diaryDate.value,
    };

    run(async () => {
      if (!data.title || !data.content)
        throw Error("Hãy nhập tiêu đề và nội dung.");

      if (entry) {
        await diaries.edit(entry._id, data);
        toast("Đã cập nhật nhật ký.");
        onCancel();
      } else {
        const result = await diaries.create({
          ...data,
          isPublic: isPublic.checked,
        });
        toast("Đã lưu nhật ký mới.");
        location.hash = "read/" + result.data._id;
      }
    });
  }

  return (
    <form className="paper editor" onSubmit={submit}>
      <h1>{entry ? "Chỉnh sửa" : "Viết nhật ký"}</h1>

      <fieldset className="moods">
        <legend>Hôm nay bạn cảm thấy thế nào?</legend>
        {MOODS.map(({ value, label, emoji }) => (
          <label key={value}>
            <input
              type="radio"
              required
              name="mood"
              value={value}
              defaultChecked={entry?.mood === value}
            />
            <span aria-hidden="true">{emoji}</span>
            {label}
          </label>
        ))}
      </fieldset>

      <label htmlFor="diaryDate">Ngày viết nhật ký</label>
      <input
        type="date"
        required
        id="diaryDate"
        name="diaryDate"
        defaultValue={
          entry?.diaryDate?.slice(0, 10) ||
          new Date(entry?.createdAt || Date.now()).toLocaleDateString("sv-SE")
        }
      />

      <CoverPicker entry={entry} file={cover} onChange={setCover} busy={busy} />

      <input
        required
        name="title"
        aria-label="Tiêu đề"
        placeholder="Tiêu đề"
        defaultValue={entry?.title}
        maxLength={150}
      />

      <textarea
        required
        name="content"
        aria-label="Nội dung"
        rows="7"
        maxLength={10000}
        placeholder="Hôm nay của bạn thế nào?"
        defaultValue={entry?.content}
      />

      {!entry && (
        <label>
          <input type="checkbox" name="isPublic" /> Công khai bài viết và ảnh
        </label>
      )}

      {entry?.isPublic && (
        <small>Bài viết và ảnh đang được chia sẻ công khai.</small>
      )}

      {error && <small role="alert">{error}</small>}

      <footer>
        <button
          type="button"
          disabled={busy}
          onClick={() => (entry ? onCancel() : (location.hash = "mine"))}
        >
          Hủy
        </button>
        <button className="primary" disabled={busy}>
          {busy ? "Đang lưu…" : entry ? "Lưu thay đổi" : "Lưu nhật ký"}
        </button>
      </footer>
    </form>
  );
}
