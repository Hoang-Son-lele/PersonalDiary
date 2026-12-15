import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useFeedback } from "../contexts/FeedbackContext";
import { useAction, useRequest } from "../hooks/useRequest";
import { diaryStamp } from "../moods";
import { comments, diaries } from "../services/api";
import DiaryCover from "../components/DiaryCover/DiaryCover";
import Editor from "./Editor";
import { date } from "./Collection";
// Khu vực hiển thị, thêm và xóa bình luận của bài viết
function Comments({ id, owner }) {
  const { user } = useAuth();
  const { notify, confirm } = useFeedback();
  const { data, error, reload } = useRequest(() => comments.list(id), [id]);
  const action = useAction();
  function submit(e) {
    e.preventDefault();
    const input = e.target.elements.content;
    const text = input.value.trim();
    action.run(async () => {
      if (!text) throw Error("Vui lòng nhập nội dung bình luận.");
      await comments.add(id, text);
      input.value = "";
      notify("Đã gửi bình luận.");
      reload();
    });
  }
  return (
    <section>
      <h2>Bình luận{data ? ` (${data.length})` : ""}</h2>
      {user ? (
        <form onSubmit={submit} noValidate>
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
        <Link to="/login">Đăng nhập để bình luận</Link>
      )}
      <small role="alert">{error || action.error}</small>
      {data && data.length === 0 && !error && (
        <p className="comment-empty">
          Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ!
        </p>
      )}
      {data?.map((c) => (
        <div className="comment" key={c._id}>
          <strong>{c.userId?.fullName}</strong> · {date(c.createdAt)}
          <p>{c.content}</p>
          {user && (owner || user._id === c.userId?._id) && (
            <button
              className="danger"
              disabled={action.busy}
              onClick={async () => {
                const ok = await confirm({
                  title: "Xóa bình luận?",
                  message: "Bình luận này sẽ bị xóa vĩnh viễn.",
                  confirmLabel: "Xóa bình luận",
                  danger: true,
                });
                if (!ok) return;
                action.run(async () => {
                  await comments.remove(c._id);
                  notify("Đã xóa bình luận.");
                  reload();
                });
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
// Trang chi tiết bài viết: xem nội dung, sửa/xóa/đổi quyền hiển thị và bình luận
export default function Entry({ id }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify, confirm } = useFeedback();
  const { data, error, status, reload } = useRequest(
    () => diaries.read(id),
    [id],
  );
  const [editing, setEditing] = useState(false);
  const action = useAction();
  // Hiển thị trạng thái tải hoặc thẻ lỗi truy cập (403 / 404 / lỗi mạng)
  if (!data) {
    if (!error) return <p role="status">Đang tải…</p>;
    return (
      <div className="state-card" role="alert">
        {status === 403 ? <Lock /> : <AlertCircle />}
        <p>{error}</p>
        <div className="state-actions">
          {status === 403 ? (
            <>
              {!user && (
                <Link className="primary" to="/login">
                  Đăng nhập
                </Link>
              )}
              <Link
                className={user ? "primary" : undefined}
                to={user ? "/mine" : "/discover"}
              >
                {user ? "Về nhật ký của tôi" : "Về trang Khám phá"}
              </Link>
            </>
          ) : status === 404 ? (
            <Link className="primary" to={user ? "/mine" : "/discover"}>
              {user ? "Về nhật ký của tôi" : "Về trang Khám phá"}
            </Link>
          ) : (
            <button className="primary" onClick={reload}>
              Thử lại
            </button>
          )}
        </div>
      </div>
    );
  }
  const owner = user && user._id === data.userId?._id;
  const edited =
    data.updatedAt &&
    data.createdAt &&
    new Date(data.updatedAt) - new Date(data.createdAt) > 1000;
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
      <button
        type="button"
        className="back-link"
        onClick={() =>
          window.history.length > 1
            ? navigate(-1)
            : navigate(user ? "/mine" : "/discover")
        }
      >
        <ArrowLeft />
        Quay lại
      </button>
      {/* Thông tin tác giả, cảm xúc, ngày viết và trạng thái */}
      <small>
        {data.userId?.fullName} · {diaryStamp(data)} ·{" "}
        {data.isPublic ? "Công khai" : "Riêng tư"}
        {edited ? " · Đã chỉnh sửa" : ""}
      </small>
      <h1>{data.title}</h1>

      <DiaryCover entry={data} />

      <p>{data.content}</p>
      {/* Các nút thao tác dành riêng cho chủ bài viết */}
      {owner && (
        <footer>
          <button disabled={action.busy} onClick={() => setEditing(true)}>
            Sửa bài
          </button>
          <button
            disabled={action.busy}
            onClick={async () => {
              const ok = await confirm({
                title: data.isPublic
                  ? "Chuyển bài về riêng tư?"
                  : "Công khai bài viết?",
                message: data.isPublic
                  ? "Chỉ mình bạn có thể xem bài viết này."
                  : "Cho phép mọi người xem bài viết và ảnh đính kèm?",
                confirmLabel: data.isPublic ? "Đặt riêng tư" : "Công khai",
              });
              if (!ok) return;
              action.run(async () => {
                await diaries.visibility(id, !data.isPublic);
                notify(
                  data.isPublic
                    ? "Đã chuyển bài về riêng tư."
                    : "Đã công khai bài viết.",
                );
                reload();
              });
            }}
          >
            {data.isPublic ? "Đặt riêng tư" : "Công khai"}
          </button>
          <button
            className="danger"
            disabled={action.busy}
            onClick={async () => {
              const ok = await confirm({
                title: "Xóa bài viết?",
                message: "Bài viết và toàn bộ bình luận sẽ bị xóa vĩnh viễn.",
                confirmLabel: "Xóa bài",
                danger: true,
              });
              if (!ok) return;
              action.run(async () => {
                await diaries.remove(id);
                notify("Đã xóa bài viết.");
                navigate("/mine");
              });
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
