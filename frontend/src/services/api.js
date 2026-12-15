const apiRoot = import.meta.env.VITE_API_URL || "/api";

// Tạo URL lấy ảnh bìa WebP (cỡ nhỏ cho danh sách, cỡ đầy đủ cho trang chi tiết)
export function coverUrl(entry, small) {
  const query = new URLSearchParams({
    size: small ? "small" : "full",
    version: entry.updatedAt || "",
  });

  return apiRoot + "/diaries/" + entry._id + "/cover?" + query;
}

// Nếu có file ảnh bìa thì đóng gói thành FormData, ngược lại gửi JSON thường
function diaryBody({ cover, ...fields }) {
  if (!cover) return fields;

  const form = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }

  form.append("cover", cover);
  return form;
}

// Dịch thông báo lỗi phổ biến từ backend sang tiếng Việt
const messages = {
  "Invalid email or password": "Email hoặc mật khẩu chưa đúng.",
  "Username already exists": "Tên đăng nhập đã được sử dụng.",
  "Email already exists": "Email đã được đăng ký.",
  "Diary not found": "Không tìm thấy bài viết.",
  "This diary is private": "Bài viết này là riêng tư.",
};

// Hàm gọi API dùng chung: tự gắn Bearer token và xử lý lỗi 401 hết phiên
async function request(path, method = "GET", body) {
  const headers = {};
  const token = sessionStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;
  const multipart = body instanceof FormData;
  if (body && !multipart) headers["Content-Type"] = "application/json";
  let response, result;
  try {
    response = await fetch(apiRoot + path, {
      method,
      headers,
      body: multipart ? body : JSON.stringify(body),
    });
    result = await response.json();
  } catch {
    throw new Error("Không thể kết nối máy chủ. Vui lòng thử lại.");
  }
  if (!response.ok) {
    if (
      response.status === 401 &&
      token &&
      token === sessionStorage.getItem("token")
    )
      window.dispatchEvent(new Event("expired"));
    const error = new Error(
      messages[result.message] ||
        Object.values(result.errors || {}).join(" ") ||
        result.message ||
        "Có lỗi xảy ra.",
    );
    error.status = response.status;
    throw error;
  }
  return result;
}
// Nhóm API xác thực tài khoản
export const auth = {
  profile: () => request("/auth/me"),
  login: (data) => request("/auth/login", "POST", data),
  register: (data) => request("/auth/register", "POST", data),
};

// Nhóm API nhật ký (cá nhân, công khai, chi tiết, thống kê)
export const diaries = {
  moodCounts: (month) =>
    request("/diaries/me/moods?" + new URLSearchParams({ month })),

  mine: () => request("/diaries/me"),
  discover: (search, page, mood) =>
    request(
      "/diaries/public?" +
        new URLSearchParams({
          search,
          page,
          limit: 9,
          ...(mood ? { mood } : {}),
        }),
    ),
  read: (id) => request("/diaries/" + id),
  create: (data) => request("/diaries", "POST", diaryBody(data)),
  edit: (id, data) => request("/diaries/" + id, "PUT", diaryBody(data)),
  visibility: (id, isPublic) =>
    request("/diaries/" + id + "/visibility", "PATCH", { isPublic }),
  remove: (id) => request("/diaries/" + id, "DELETE"),
};
// Nhóm API bình luận trên bài viết
export const comments = {
  list: (id) => request("/diaries/" + id + "/comments"),
  add: (id, content) =>
    request("/diaries/" + id + "/comments", "POST", { content }),
  remove: (id) => request("/comments/" + id, "DELETE"),
};
