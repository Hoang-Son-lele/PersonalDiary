import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNotify } from "../contexts/NotifyContext";
import { useAction, useRequest } from "../hooks/useRequest";
import { diaryStamp } from "../moods";
import { comments, diaries } from "../services/api";
import DiaryCover from "../components/DiaryCover/DiaryCover";
import Editor from "./Editor";
import { date } from "./Collection";
function Comments({ id, owner }) {
  const { user } = useAuth();
  const { confirm, toast } = useNotify();
  const { data, error, reload } = useRequest(() => comments.list(id), [id]);
  const action = useAction();
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.content;
    action.run(async () => {
      await comments.add(id, input.value.trim());
      input.value = "";
      toast("Đã đăng bình luận.");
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
              onClick={async () => {
                if (
                  await confirm({
                    title: "Xóa bình luận",
                    message: "Bạn có chắc muốn xóa bình luận này không?",
                    confirmText: "Xóa bình luận",
                    danger: true,
                  })
                ) {
                  action.run(async () => {
                    await comments.remove(c._id);
                    toast("Đã xóa bình luận.");
                    reload();
                  });
                }
              }}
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
  const { confirm, toast } = useNotify();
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
            onClick={async () => {
              const nextPublic = !data.isPublic;
              if (
                await confirm({
                  title: nextPublic
                    ? "Công khai bài viết"
                    : "Đặt bài viết về riêng tư",
                  message: nextPublic
                    ? "Cho phép mọi người xem bài viết và ảnh đính kèm?"
                    : "Chuyển bài về riêng tư? Người khác sẽ không thể xem bài này nữa.",
                  confirmText: nextPublic ? "Công khai" : "Đặt riêng tư",
                })
              ) {
                action.run(async () => {
                  await diaries.visibility(id, nextPublic);
                  toast(
                    nextPublic
                      ? "Đã công khai bài viết."
                      : "Đã chuyển bài viết về riêng tư.",
                  );
                  reload();
                });
              }
            }}
          >
            {data.isPublic ? "Đặt riêng tư" : "Công khai"}
          </button>
          <button
            disabled={action.busy}
            onClick={async () => {
              if (
                await confirm({
                  title: "Xóa bài viết",
                  message: "Xóa vĩnh viễn bài viết này và toàn bộ bình luận?",
                  confirmText: "Xóa bài",
                  danger: true,
                })
              ) {
                action.run(async () => {
                  await diaries.remove(id);
                  toast("Đã xóa bài viết.");
                  location.hash = "mine";
                });
              }
            }}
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
