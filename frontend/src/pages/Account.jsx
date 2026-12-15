import { useState } from "react";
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
import { useNotify } from "../contexts/NotifyContext";
import { useAction } from "../hooks/useRequest";
import { auth } from "../services/api";
function Field({ icon: Icon, label, type = "text", ...props }) {
  const [show, toggle] = useState(false);
  return (
    <div>
      <label htmlFor={props.name}>{label}</label>
      <div className="input">
        <Icon />
        <input
          required
          id={props.name}
          type={show ? "text" : type}
          {...props}
        />
        {type === "password" && (
          <button
            type="button"
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => toggle(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
    </div>
  );
}
export default function Account({ register }) {
  const { signIn } = useAuth();
  const { toast } = useNotify();
  const { run, error, busy } = useAction();
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      if (register) {
        if (data.password !== data.confirmPassword)
          throw Error("Mật khẩu xác nhận chưa khớp.");
        await auth.register(data);
      }
      await signIn(data);
      toast(register ? "Tạo tài khoản thành công." : "Đăng nhập thành công.");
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
        <a className="explore" href="#discover">
          <Compass />
          Khám phá nhật ký
        </a>
        <form onSubmit={submit}>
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
              />
              <Field
                name="username"
                label="Tên đăng nhập"
                icon={AtSign}
                minLength={3}
                maxLength={30}
              />
            </>
          )}
          <Field
            name="email"
            label="Email"
            icon={Mail}
            type="email"
            placeholder="ban@example.com"
            autoComplete="email"
          />
          <Field
            name="password"
            label="Mật khẩu"
            icon={LockKeyhole}
            type="password"
            minLength={register ? 8 : 1}
            placeholder={register ? "Ít nhất 8 ký tự" : "Nhập mật khẩu"}
            autoComplete={register ? "new-password" : "current-password"}
          />
          {register && (
            <Field
              name="confirmPassword"
              label="Xác nhận mật khẩu"
              icon={LockKeyhole}
              type="password"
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
            <a href={register ? "#login" : "#register"}>
              {register ? "Đăng nhập" : "Đăng ký ngay"}
            </a>
          </div>
        </form>
      </section>
    </main>
  );
}
