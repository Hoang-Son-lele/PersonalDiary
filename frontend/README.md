# Nếp

Chạy backend ở cổng 5000. Trong thư mục frontend, chạy `npm ci` rồi `npm run dev`. Vite chuyển tiếp /api đến http://127.0.0.1:5000.

Để triển khai, chạy `npm run build` và phục vụ thư mục dist. Cấu hình máy chủ chuyển tiếp /api tới Express hoặc đặt VITE_API_URL trong .env trước khi build (ví dụ http://localhost:5000/api, không có dấu / ở cuối).

- src/services/api.js chứa các hàm gọi API và xử lý lỗi.
- AuthContext lưu người dùng và quản lý JWT trong sessionStorage của tab.
- DiaryContext quản lý danh sách, tìm kiếm, bộ lọc và phân trang.
- src/pages chứa các màn hình. src/components chứa thành phần dùng chung và minh họa.
- src/hooks/useRequest.js xử lý tải dữ liệu và trạng thái khi gửi biểu mẫu.

Khi Vite chạy ở cổng 5173 và máy đã cài Edge, chạy `node tests/smoke.mjs` để kiểm tra với API giả lập.
