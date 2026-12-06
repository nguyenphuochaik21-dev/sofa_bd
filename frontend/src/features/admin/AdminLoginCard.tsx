import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient';

interface AdminLoginCardProps {
  externalError?: string;
}

export function AdminLoginCard({ externalError }: AdminLoginCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ Email quản trị và Mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg('Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.');
      }
    } catch {
      setErrorMsg('Không thể kết nối dịch vụ xác thực. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-atelier-bg px-4 py-12 text-atelier-ivory">
      <div className="w-full max-w-md rounded-2xl bg-atelier-surface p-7 sm:p-9 shadow-atelier stitched-border">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-atelier-bg stitched-border font-display text-2xl font-bold text-atelier-brass">
            T
          </span>
          <div>
            <p className="font-display text-2xl font-semibold text-atelier-ivory">
              Quản Trị Xưởng Mr. Thuận
            </p>
            <p className="flex items-center gap-1 text-xs text-atelier-brass">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Bọc Lại Ghế Sofa Bình Dương</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-7 space-y-5" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-atelier-muted">
              Email tài khoản quản trị
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@bocghesofabinhduong.vn"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border brass-hairline bg-atelier-bg px-4 py-2.5 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-atelier-muted"
            >
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="min-h-[46px] w-full rounded-xl border brass-hairline bg-atelier-bg pl-4 pr-11 py-2.5 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-atelier-muted hover:text-atelier-ivory"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {(errorMsg || externalError) && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {errorMsg || externalError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-brass px-5 py-3 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang xác thực phiên quản trị...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>Đăng nhập hệ thống quản lý xưởng</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t brass-hairline pt-4 text-center">
          <Link to="/" className="text-xs text-atelier-muted hover:text-atelier-brass">
            Quay về trang chủ khách hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
