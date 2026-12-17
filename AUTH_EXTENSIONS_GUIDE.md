# Hướng dẫn thêm 2 tính năng mở rộng cho phần Auth

Tài liệu này lưu riêng toàn bộ code của 2 tính năng mở rộng để bạn có thể tự ghép vào dự án bất cứ lúc nào.

---

# TÍNH NĂNG 1: Validate hiển thị toàn bộ lỗi dưới từng ô nhập (Frontend, không dùng `...`)

## 1.1. Sửa file `frontend/src/pages/Account.jsx`

### A. Thay thế dòng 19–51 (toàn bộ hàm `Field`)
```jsx
function Field(props) {
  const Icon = props.icon;
  const type = props.type || "text";
  const [show, setShow] = useState(false);

  return (
    <div>
      <label htmlFor={props.name}>{props.label}</label>
      <div className={props.error ? "input input-error" : "input"}>
        <Icon />
        <input
          required
          id={props.name}
          name={props.name}
          type={show ? "text" : type}
          placeholder={props.placeholder}
          autoComplete={props.autoComplete}
          minLength={props.minLength}
          maxLength={props.maxLength}
          aria-invalid={Boolean(props.error)}
          onChange={props.onChange}
        />
        {type === "password" && (
          <button
            type="button"
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {props.error && (
        <small className="field-error" role="alert">
          {props.error}
        </small>
      )}
    </div>
  );
}
```

### B. Thay thế dòng 52–88 (phần khai báo `Account` và hàm `submit`)
```jsx
export default function Account(props) {
  const register = props.register;
  const { signIn } = useAuth();
  const { notify } = useFeedback();
  const { run, error, busy } = useAction();
  const [fieldErrors, setFieldErrors] = useState({});

  function clearFieldError(e) {
    const fieldName = e.target.name;
    if (fieldErrors[fieldName]) {
      const updated = Object.assign({}, fieldErrors);
      updated[fieldName] = "";
      setFieldErrors(updated);
    }
  }

  function submit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);
    const nextErrors = {};

    if (register) {
      const fullName = (data.fullName || "").trim();
      if (fullName.length < 2) {
        nextErrors.fullName = "Vui lòng nhập họ và tên (ít nhất 2 ký tự).";
      }

      const username = (data.username || "").trim();
      if (username.length < 3) {
        nextErrors.username = "Vui lòng nhập tên đăng nhập (ít nhất 3 ký tự).";
      }
    }

    const email = (data.email || "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Vui lòng nhập địa chỉ email hợp lệ.";
    }

    const password = data.password || "";
    if (!password) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    } else if (register && password.length < 8) {
      nextErrors.password = "Mật khẩu phải có ít nhất 8 ký tự.";
    }

    if (register) {
      const confirmPassword = data.confirmPassword || "";
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Mật khẩu xác nhận chưa khớp.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    run(async () => {
      if (register) {
        await auth.register(data);
        notify("Tạo tài khoản thành công.");
        await signIn(data, { silent: true });
      } else {
        await signIn(data);
      }
    });
  }
```

### C. Sửa 5 thẻ `<Field />` trong `Account.jsx` (vị trí theo file gốc trước khi sửa)
- Ô `fullName` (**dòng 117–124**): thêm `error={fieldErrors.fullName}` và `onChange={clearFieldError}` trước `/>`
- Ô `username` (**dòng 125–132**): thêm `error={fieldErrors.username}` và `onChange={clearFieldError}` trước `/>`
- Ô `email` (**dòng 135–142**): thêm `error={fieldErrors.email}` và `onChange={clearFieldError}` trước `/>`
- Ô `password` (**dòng 143–153**): thêm `error={fieldErrors.password}` và `onChange={clearFieldError}` trước `/>`
- Ô `confirmPassword` (**dòng 155–162**): thêm `error={fieldErrors.confirmPassword}` và `onChange={clearFieldError}` trước `/>`

---

## 1.2. Sửa file `frontend/src/style.css`

Chèn vào **sau dòng 483** (ngay sau `.centered a { ... }`, trước `@media` ở dòng 496) hoặc **cuối file (sau dòng 558)**:
```css
.input-error {
  border-color: #ad422b;
}
.input-error:focus-within {
  outline: 2px solid #d9826c;
}
.field-error {
  margin-top: 6px;
  font-size: 13px;
}
```

---
---

# TÍNH NĂNG 2: Quên mật khẩu bằng mã OTP 6 số qua Gmail (`nodemailer`)

## 2.0. Cài thư viện & cấu hình `.env`

1. Cài `nodemailer` trong thư mục `backend` (nếu chưa cài):
   ```powershell
   cd backend
   npm install nodemailer
   ```
2. Điền 2 biến vào `backend/.env`:
   ```env
   SMTP_USER=email_cua_ban@gmail.com
   SMTP_PASS=mat_khau_ung_dung_16_ky_tu
   ```
   *(Lấy `SMTP_PASS` bằng cách bật Xác minh 2 bước tại https://myaccount.google.com/security rồi tạo App Password tại https://myaccount.google.com/apppasswords.)*

---

## 2.1. Tạo file mới `backend/utils/sendEmail.js`

```js
const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    await transporter.sendMail({
        from: process.env.SMTP_USER,
        to,
        subject,
        text
    });
};

module.exports = sendEmail;
```

---

## 2.2. Sửa file `backend/models/userModel.js`

Chèn **sau dòng 31** (thêm dấu `,` sau dấu `}` ở dòng 31, ngay trước dấu `},` ở dòng 32):
```js
        resetOtp: {
            type: String,
            select: false
        },

        resetOtpExpires: {
            type: Date,
            select: false
        }
```

---

## 2.3. Sửa file `backend/validators/authValidator.js`

Thay thế **dòng 97–100** (`module.exports = ...`) bằng đoạn sau:
```js
const validateForgotPassword = (req, res, next) => {
    const { email } = req.body || {};
    const errors = {};

    if (typeof email !== "string" || !email.trim()) {
        errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Email is invalid";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body.email = email.trim().toLowerCase();
    next();
};

const validateResetPassword = (req, res, next) => {
    const { email, otp, newPassword, confirmPassword } = req.body || {};
    const errors = {};

    if (typeof email !== "string" || !email.trim()) {
        errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Email is invalid";
    }

    if (typeof otp !== "string" || !/^\d{6}$/.test(otp.trim())) {
        errors.otp = "OTP must be 6 digits";
    }

    if (typeof newPassword !== "string" || !newPassword.trim()) {
        errors.newPassword = "New password is required";
    } else if (newPassword.length < 8) {
        errors.newPassword = "Password must be at least 8 characters";
    }

    if (typeof confirmPassword !== "string" || !confirmPassword) {
        errors.confirmPassword = "Confirm password is required";
    } else if (confirmPassword !== newPassword) {
        errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    req.body.email = email.trim().toLowerCase();
    req.body.otp = otp.trim();
    next();
};

module.exports = {
    validateRegister,
    validateLogin,
    validateForgotPassword,
    validateResetPassword
};
```

---

## 2.4. Sửa file `backend/services/authService.js`

1. Chèn **sau dòng 4** (ngay sau `const createError = require("../utils/createError");`):
```js
const sendEmail = require("../utils/sendEmail");
```

2. Thay thế **dòng 72–76** (`module.exports = ...`) bằng đoạn sau:
```js
// FORGOT PASSWORD (SEND OTP)
const forgotPassword = async ({ email }) => {
    const user = await User.findOne({ email });
    if (!user) {
        throw createError("Email not found", 404);
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetOtp = otp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmail(
        user.email,
        "Mã OTP đặt lại mật khẩu",
        `Mã OTP của bạn là: ${otp}. Mã có hiệu lực trong 10 phút.`
    );

    return { email: user.email };
};

// RESET PASSWORD (VERIFY OTP & UPDATE PASSWORD)
const resetPassword = async ({ email, otp, newPassword }) => {
    const user = await User.findOne({ email }).select("+resetOtp +resetOtpExpires");

    if (
        !user ||
        user.resetOtp !== otp ||
        !user.resetOtpExpires ||
        user.resetOtpExpires < new Date()
    ) {
        throw createError("Invalid or expired OTP", 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    return { email: user.email };
};

module.exports = {
    register,
    login,
    getProfile,
    forgotPassword,
    resetPassword
};
```

---

## 2.5. Sửa file `backend/controllers/authController.js`

Thay thế **dòng 44–48** (`module.exports = ...`) bằng đoạn sau:
```js
// FORGOT PASSWORD
const forgotPassword = async (req, res, next) => {
    try {
        const result = await authService.forgotPassword(req.body);
        return res.status(200).json({
            success: true,
            message: "OTP sent to email",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// RESET PASSWORD
const resetPassword = async (req, res, next) => {
    try {
        const result = await authService.resetPassword(req.body);
        return res.status(200).json({
            success: true,
            message: "Password reset successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getProfile,
    forgotPassword,
    resetPassword
};
```

---

## 2.6. Sửa file `backend/routes/authRoutes.js`

Thay thế **dòng 4–12** bằng đoạn sau:
```js
const {
    validateRegister,
    validateLogin,
    validateForgotPassword,
    validateResetPassword
} = require("../validators/authValidator");
const authMiddleware = require("../middlewares/authMiddleware");
const router = express.Router();
router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.post("/forgot-password", validateForgotPassword, authController.forgotPassword);
router.post("/reset-password", validateResetPassword, authController.resetPassword);
router.get("/me", authMiddleware, authController.getProfile);
```

---

## 2.7. Sửa file `frontend/src/services/api.js`

1. Chèn **sau dòng 31** (trong object `messages`, ngay sau `"Email already exists"`):
```js
  "Email not found": "Email chưa được đăng ký.",
  "Invalid or expired OTP": "Mã OTP không đúng hoặc đã hết hạn.",
```

2. Thay thế **dòng 73–77** (`export const auth = ...`) bằng đoạn sau:
```js
export const auth = {
  profile: () => request("/auth/me"),
  login: (data) => request("/auth/login", "POST", data),
  register: (data) => request("/auth/register", "POST", data),
  forgotPassword: (email) =>
    request("/auth/forgot-password", "POST", { email }),
  resetPassword: (data) => request("/auth/reset-password", "POST", data),
};
```

---

## 2.8. Tạo file mới `frontend/src/pages/ForgotPassword.jsx`

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, KeyRound, LockKeyhole, ArrowRight, Compass } from "lucide-react";
import Landscape from "../components/Landscape";
import { Brand } from "../components/Brand";
import { useFeedback } from "../contexts/FeedbackContext";
import { useAction } from "../hooks/useRequest";
import { auth } from "../services/api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { notify } = useFeedback();
  const { run, error, busy } = useAction();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function handleSendOtp(e) {
    e.preventDefault();
    run(async () => {
      const value = email.trim();
      if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw Error("Vui lòng nhập địa chỉ email hợp lệ.");
      }
      await auth.forgotPassword(value);
      setEmail(value);
      setStep(2);
      notify("Đã gửi mã OTP qua email.");
    });
  }

  function handleResetPassword(e) {
    e.preventDefault();
    run(async () => {
      if (!/^\d{6}$/.test(otp.trim())) {
        throw Error("Mã OTP phải gồm 6 chữ số.");
      }
      if (newPassword.length < 8) {
        throw Error("Mật khẩu mới phải có ít nhất 8 ký tự.");
      }
      if (newPassword !== confirmPassword) {
        throw Error("Mật khẩu xác nhận chưa khớp.");
      }
      await auth.resetPassword({
        email,
        otp: otp.trim(),
        newPassword,
        confirmPassword,
      });
      notify("Đặt lại mật khẩu thành công.");
      navigate("/login");
    });
  }

  return (
    <main className="account">
      <aside>
        <Landscape />
        <Brand />
        <div className="quote">
          <h1>
            Ghi lại hôm nay,
            <br />
            <em>để nhớ mai sau.</em>
          </h1>
          <p>Một góc nhỏ để bạn lưu giữ những điều bình dị.</p>
        </div>
      </aside>

      <section>
        <Link className="explore" to="/discover">
          <Compass />
          Khám phá nhật ký
        </Link>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} noValidate>
            <h2>Quên mật khẩu</h2>
            <p>Nhập email đã đăng ký để nhận mã OTP.</p>
            <div>
              <label htmlFor="email">Email</label>
              <div className="input">
                <Mail />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>
            {error && <small role="alert">{error}</small>}
            <button className="primary" disabled={busy}>
              {busy ? "Đang gửi…" : "Gửi mã OTP"}
              <ArrowRight />
            </button>
            <div className="centered">
              <Link to="/login">Quay lại đăng nhập</Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} noValidate>
            <h2>Đặt lại mật khẩu</h2>
            <p>Nhập mã OTP đã gửi tới {email}.</p>
            <div>
              <label htmlFor="otp">Mã OTP</label>
              <div className="input">
                <KeyRound />
                <input
                  id="otp"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                />
              </div>
            </div>
            <div>
              <label htmlFor="newPassword">Mật khẩu mới</label>
              <div className="input">
                <LockKeyhole />
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>
            </div>
            <div>
              <label htmlFor="confirmPassword">Xác nhận mật khẩu</label>
              <div className="input">
                <LockKeyhole />
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                />
              </div>
            </div>
            {error && <small role="alert">{error}</small>}
            <button className="primary" disabled={busy}>
              {busy ? "Đang xử lý…" : "Đặt lại mật khẩu"}
              <ArrowRight />
            </button>
            <div className="centered">
              <Link to="/login">Quay lại đăng nhập</Link>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
```

---

## 2.9. Sửa file `frontend/src/pages/Account.jsx`

Chèn **sau dòng 163** (ngay sau đoạn `{register && (<Field name="confirmPassword" ... />)}`, trước dòng `{error && ...}` ở dòng 164):
```jsx
{!register && (
  <div className="forgot-link">
    <Link to="/forgot-password">Quên mật khẩu?</Link>
  </div>
)}
```

---

## 2.10. Sửa file `frontend/src/main.jsx`

1. Chèn **sau dòng 24** (ngay sau `import Account from "./pages/Account";`):
```jsx
import ForgotPassword from "./pages/ForgotPassword";
```

2. Chèn **sau dòng 119** (ngay sau `<Route path="/register" ... />`, trước `<Route element={<Layout />}>`):
```jsx
<Route
  path="/forgot-password"
  element={
    <GuestOnly>
      <ForgotPassword />
    </GuestOnly>
  }
/>
```

---

## 2.11. Sửa file `frontend/src/style.css`

Chèn **sau dòng 483** (ngay sau `.centered a { ... }`) hoặc **cuối file (sau dòng 558)**:
```css
.forgot-link {
  margin-top: -10px;
  text-align: right;
  font-size: 14px;
}
```
