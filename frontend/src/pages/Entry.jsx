import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useAction, useRequest } from "../hooks/useRequest";
import { diaryStamp } from "../moods";
import { comments, diaries } from "../services/api";
import DiaryCover from "../components/DiaryCover/DiaryCover";
import Editor from "./Editor";
import { date } from "./Collection";
function Comments({ id, owner }) {
  const { user } = useAuth();
  const { data, error, reload } = useRequest(() => comments.list(id), [id]);
  const action = useAction();
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.content;
    action.run(async () => {
      await comments.add(id, input.value.trim());
      input.value = "";
      reload();
    });
  }
  return (
    <section>
      <h2>Bình luận</h2>
      {user ? (
        <form onSubmit={submit}>
          <textarea
            name="content"
            required
            maxLength={1000}
            disabled={action.busy}
            aria-label="Viết bình luận"
            placeholder="Chia sẻ cảm nghĩ…"
          />
          <button className="primary" disabled={action.busy}>
            Gửi bình luận
          </button>
        </form>
      ) : (
        <a href="#login">Đăng nhập để bình luận</a>
      )}
      <small role="alert">{error || action.error}</small>
      {data?.map((c) => (
        <div className="comment" key={c._id}>
          <strong>{c.userId?.fullName}</strong> · {date(c.createdAt)}
          <p>{c.content}</p>
          {user && (owner || user._id === c.userId?._id) && (
            <button
              disabled={action.busy}
              onClick={() =>
                confirm("Xóa bình luận này?") &&
                action.run(async () => {
                  await comments.remove(c._id);
                  reload();
                })
              }
            >
              Xóa bình luận
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
export default function Entry({ id }) {
  const { user } = useAuth();
  const { data, error, reload } = useRequest(() => diaries.read(id), [id]);
  const [editing, setEditing] = useState(false);
  const action = useAction();
  if (!data)
    return (
      <p>
        {error || "Đang tải…"}{" "}
        {error && <button onClick={reload}>Thử lại</button>}
      </p>
    );
  const owner = user && user._id === data.userId?._id;
  if (editing)
    return (
      <Editor
        entry={data}
        onCancel={() => {
          setEditing(false);
          reload();
        }}
      />
    );
  return (
    <article className="paper">
      <small>
        {data.userId?.fullName} · {diaryStamp(data)} ·{" "}
        {data.isPublic ? "Công khai" : "Riêng tư"}
      </small>
      <h1>{data.title}</h1>

      <DiaryCover entry={data} />

      <p>{data.content}</p>
      {owner && (
        <footer>
          <button disabled={action.busy} onClick={() => setEditing(true)}>
            Sửa bài
          </button>
          <button
            disabled={action.busy}
            onClick={() =>
              confirm(
                data.isPublic
                  ? "Chuyển bài về riêng tư?"
                  : "Cho phép mọi người xem bài viết và ảnh đính kèm?",
              ) &&
              action.run(async () => {
                await diaries.visibility(id, !data.isPublic);
                reload();
              })
            }
          >
            {data.isPublic ? "Đặt riêng tư" : "Công khai"}
          </button>
          <button
            disabled={action.busy}
            onClick={() =>
              confirm("Xóa vĩnh viễn bài và bình luận?") &&
              action.run(async () => {
                await diaries.remove(id);
                location.hash = "mine";
              })
            }
          >
            Xóa bài
          </button>
        </footer>
      )}
      <small role="alert">{action.error}</small>
      <Comments id={id} owner={owner} />
    </article>
  );
}
