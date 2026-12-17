import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Compass,
  UserRound,
  AtSign,
} from "lucide-react";
import Landscape from "../components/Landscape";
import { Brand } from "../components/Brand";
import { useAuth } from "../contexts/AuthContext";
import { useFeedback } from "../contexts/FeedbackContext";
import { useAction } from "../hooks/useRequest";
import { auth } from "../services/api";
function Field(props) {
  const Icon = props.icon;
  const type = props.type || "text";
  const [show, setShow] = useState(false);

  return (
    <div>
      <label htmlFor={props.name}>{props.label}</label>
      <div className="input">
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
    </div>
  );
}
export default function Account(props) {
  const register = props.register;
  const { signIn } = useAuth();
  const { notify } = useFeedback();
  const { run, error, busy } = useAction();

  function submit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);

    run(async () => {
      if (register) {
        const fullName = (data.fullName || "").trim();
        const username = (data.username || "").trim();
        if (fullName.length < 2)
          throw Error("Vui lòng nhập họ và tên (ít nhất 2 ký tự).");
        if (username.length < 3)
          throw Error("Vui lòng nhập tên đăng nhập (ít nhất 3 ký tự).");
      }
      const email = (data.email || "").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw Error("Vui lòng nhập địa chỉ email hợp lệ.");
      if (!data.password) throw Error("Vui lòng nhập mật khẩu.");
      if (register) {
        if (data.password.length < 8)
          throw Error("Mật khẩu phải có ít nhất 8 ký tự.");
        if (data.password !== data.confirmPassword)
          throw Error("Mật khẩu xác nhận chưa khớp.");
        await auth.register(data);
        notify("Tạo tài khoản thành công.");
        await signIn(data, { silent: true });
      } else {
        await signIn(data);
      }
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
        <form onSubmit={submit} noValidate>
          <h2>{register ? "Tạo tài khoản" : "Chào bạn trở lại"}</h2>
          <p>
            {register
              ? "Bắt đầu viết những dòng đầu tiên của bạn."
              : "Đăng nhập để tiếp tục viết nhật ký của bạn."}
          </p>
          {register && (
            <>
              <Field
                name="fullName"
                label="Họ và tên"
                icon={UserRound}
                minLength={2}
                maxLength={100}
                placeholder="Enter your full name"
              />
              <Field
                name="username"
                label="Tên đăng nhập"
                icon={AtSign}
                minLength={3}
                maxLength={30}
                placeholder="Choose a username"
              />
            </>
          )}
          <Field
            name="email"
            label="Email"
            icon={Mail}
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Field
            name="password"
            label="Mật khẩu"
            icon={LockKeyhole}
            type="password"
            minLength={register ? 8 : 1}
            placeholder={
              register ? "At least 8 characters" : "Enter your password"
            }
            autoComplete={register ? "new-password" : "current-password"}
          />
          {register && (
            <Field
              name="confirmPassword"
              label="Xác nhận mật khẩu"
              icon={LockKeyhole}
              type="password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
          )}
          {error && <small role="alert">{error}</small>}
          <button className="primary" disabled={busy}>
            {busy ? "Đang xử lý…" : register ? "Đăng ký" : "Đăng nhập"}
            <ArrowRight />
          </button>
          <div className="centered">
            {register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Đăng nhập" : "Đăng ký ngay"}
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}
