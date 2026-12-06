import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/apiClient';
import type { AdminAccountItem, AdminDashboardSummary, AdminRole } from '../../types/domain';

interface AdminAccountsTabProps {
  currentAdmin: AdminDashboardSummary['adminProfile'];
  onChanged?: () => void;
}

const ROLE_LABELS_VI: Record<AdminRole, string> = {
  owner: 'Chủ xưởng (Owner)',
  admin: 'Quản trị viên',
  staff: 'Nhân sự xưởng',
};

export function AdminAccountsTab({ currentAdmin, onChanged }: AdminAccountsTabProps) {
  const isOwner = currentAdmin.role === 'owner';

  // --- Self Change Password State ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  // --- Team Accounts List & Create State ---
  const [accounts, setAccounts] = useState<AdminAccountItem[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountsError, setAccountsError] = useState('');
  const [accountsNotice, setAccountsNotice] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAccPassword, setNewAccPassword] = useState('');
  const [showCreatePwd, setShowCreatePwd] = useState(false);
  const [newRole, setNewRole] = useState<AdminRole>('admin');
  const [creatingAcc, setCreatingAcc] = useState(false);

  // --- Per-row Reset Password State ---
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [busyAccountId, setBusyAccountId] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    try {
      const list = await adminApi.listAccounts();
      setAccounts(list);
      setAccountsError('');
    } catch (err) {
      setAccountsError(
        err instanceof Error ? err.message : 'Không thể tải danh sách tài khoản quản trị.'
      );
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  useEffect(() => {
    void fetchAccounts();
  }, [fetchAccounts]);

  const handleChangeMyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!currentPassword) {
      setPwdError('Vui lòng nhập mật khẩu hiện tại của bạn.');
      return;
    }
    if (newPassword.length < 8) {
      setPwdError('Mật khẩu mới cần có ít nhất 8 ký tự để đảm bảo an toàn.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Mật khẩu nhập lại chưa trùng khớp với mật khẩu mới.');
      return;
    }
    if (currentPassword === newPassword) {
      setPwdError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }

    setPwdSubmitting(true);
    try {
      const res = await adminApi.changeMyPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPwdSuccess(res.message || 'Đã cập nhật mật khẩu mới thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdError(
        err instanceof Error ? err.message : 'Đổi mật khẩu chưa thành công. Vui lòng thử lại.'
      );
    } finally {
      setPwdSubmitting(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountsError('');
    setAccountsNotice('');

    if (newFullName.trim().length < 2) {
      setAccountsError('Vui lòng nhập họ tên người dùng (tối thiểu 2 ký tự).');
      return;
    }
    if (!newEmail.trim() || !newEmail.includes('@')) {
      setAccountsError('Vui lòng nhập địa chỉ Email hợp lệ.');
      return;
    }
    if (newAccPassword.length < 8) {
      setAccountsError('Mật khẩu khởi tạo cần có ít nhất 8 ký tự.');
      return;
    }

    setCreatingAcc(true);
    try {
      const created = await adminApi.createAccount({
        full_name: newFullName.trim(),
        email: newEmail.trim().toLowerCase(),
        password: newAccPassword,
        role: newRole,
      });
      setAccountsNotice(`Đã tạo tài khoản quản trị mới cho ${created.full_name} (${created.email}).`);
      setNewFullName('');
      setNewEmail('');
      setNewAccPassword('');
      setNewRole('admin');
      setShowCreateForm(false);
      await fetchAccounts();
      onChanged?.();
    } catch (err) {
      setAccountsError(
        err instanceof Error ? err.message : 'Không thể tạo tài khoản quản trị mới.'
      );
    } finally {
      setCreatingAcc(false);
    }
  };

  const handleToggleActive = async (acc: AdminAccountItem) => {
    setAccountsError('');
    setAccountsNotice('');
    setBusyAccountId(acc.id);
    try {
      const updated = await adminApi.updateAccount(acc.id, {
        is_active: !acc.is_active,
      });
      setAccountsNotice(
        updated.is_active
          ? `Đã mở khóa tài khoản ${updated.email}.`
          : `Đã tạm khóa quyền đăng nhập của ${updated.email}.`
      );
      await fetchAccounts();
    } catch (err) {
      setAccountsError(
        err instanceof Error ? err.message : 'Không thể cập nhật trạng thái tài khoản.'
      );
    } finally {
      setBusyAccountId(null);
    }
  };

  const handleChangeRole = async (acc: AdminAccountItem, role: AdminRole) => {
    setAccountsError('');
    setAccountsNotice('');
    setBusyAccountId(acc.id);
    try {
      const updated = await adminApi.updateAccount(acc.id, { role });
      setAccountsNotice(
        `Đã chuyển phân quyền của ${updated.full_name} sang ${ROLE_LABELS_VI[updated.role]}.`
      );
      await fetchAccounts();
    } catch (err) {
      setAccountsError(err instanceof Error ? err.message : 'Không thể thay đổi phân quyền.');
    } finally {
      setBusyAccountId(null);
    }
  };

  const handleResetMemberPassword = async (acc: AdminAccountItem) => {
    setAccountsError('');
    setAccountsNotice('');
    if (resetPasswordValue.length < 8) {
      setAccountsError('Mật khẩu đặt lại cần có ít nhất 8 ký tự.');
      return;
    }

    setBusyAccountId(acc.id);
    try {
      await adminApi.updateAccount(acc.id, { new_password: resetPasswordValue });
      setAccountsNotice(`Đã đặt lại mật khẩu mới cho tài khoản ${acc.email}.`);
      setResetTargetId(null);
      setResetPasswordValue('');
    } catch (err) {
      setAccountsError(err instanceof Error ? err.message : 'Không thể đặt lại mật khẩu.');
    } finally {
      setBusyAccountId(null);
    }
  };

  const handleDeleteAccount = async (acc: AdminAccountItem) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản quản trị "${acc.full_name}" (${acc.email})?`
      )
    ) {
      return;
    }
    setAccountsError('');
    setAccountsNotice('');
    setBusyAccountId(acc.id);
    try {
      await adminApi.deleteAccount(acc.id);
      setAccountsNotice(`Đã xóa tài khoản ${acc.email} khỏi hệ thống.`);
      await fetchAccounts();
      onChanged?.();
    } catch (err) {
      setAccountsError(err instanceof Error ? err.message : 'Không thể xóa tài khoản.');
    } finally {
      setBusyAccountId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column (5 cols): Change Current User Password */}
      <div className="rounded-2xl bg-atelier-surface p-5 sm:p-6 atelier-panel lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-bg text-atelier-brass border brass-hairline">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
              Đổi mật khẩu cá nhân
            </h2>
            <p className="text-xs text-atelier-muted">
              Cập nhật mật khẩu đăng nhập cho tài khoản của bạn
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border brass-hairline bg-atelier-bg/85 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-atelier-ivory">{currentAdmin.fullName}</span>
            <span className="rounded-full border border-atelier-brass/45 bg-atelier-brass/15 px-2.5 py-0.5 text-[11px] font-semibold text-atelier-brass">
              {ROLE_LABELS_VI[currentAdmin.role]}
            </span>
          </div>
          <p className="mt-1 text-atelier-muted">{currentAdmin.email}</p>
        </div>

        <form onSubmit={handleChangeMyPassword} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="current-admin-password"
              className="block text-xs font-semibold text-atelier-muted"
            >
              Mật khẩu hiện tại <span className="text-red-400">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="current-admin-password"
                type={showCurrentPwd ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Nhập mật khẩu đang sử dụng"
                className="min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg pl-3.5 pr-10 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPwd((p) => !p)}
                aria-label={showCurrentPwd ? 'Ẩn mật khẩu hiện tại' : 'Hiện mật khẩu hiện tại'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-atelier-muted hover:text-atelier-ivory"
              >
                {showCurrentPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-admin-password"
              className="block text-xs font-semibold text-atelier-muted"
            >
              Mật khẩu mới (tối thiểu 8 ký tự) <span className="text-red-400">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="new-admin-password"
                type={showNewPwd ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự, nên có chữ hoa & số"
                className="min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg pl-3.5 pr-10 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
              />
              <button
                type="button"
                onClick={() => setShowNewPwd((p) => !p)}
                aria-label={showNewPwd ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-atelier-muted hover:text-atelier-ivory"
              >
                {showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-admin-password"
              className="block text-xs font-semibold text-atelier-muted"
            >
              Nhập lại mật khẩu mới <span className="text-red-400">*</span>
            </label>
            <input
              id="confirm-admin-password"
              type={showNewPwd ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại chính xác mật khẩu mới"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
            />
          </div>

          {pwdError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
            >
              {pwdError}
            </div>
          )}

          {pwdSuccess && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{pwdSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={pwdSubmitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] disabled:opacity-60 transition-colors"
          >
            {pwdSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang cập nhật mật khẩu...</span>
              </>
            ) : (
              <span>Lưu mật khẩu mới</span>
            )}
          </button>
        </form>
      </div>

      {/* Right Column (7 cols): Team Admin Accounts List & Provisioning */}
      <div className="rounded-2xl bg-atelier-surface p-5 sm:p-6 atelier-panel lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-bg text-atelier-brass border brass-hairline">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
                Danh sách tài khoản quản trị
              </h2>
              <p className="text-xs text-atelier-muted">
                Cấp thêm tài khoản cho quản lý hoặc nhân sự điều phối xưởng
              </p>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => {
                setShowCreateForm((prev) => !prev);
                setAccountsError('');
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span>{showCreateForm ? 'Đóng khung tạo mới' : 'Thêm tài khoản khác'}</span>
            </button>
          )}
        </div>

        {!isOwner && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border brass-hairline bg-atelier-bg/80 px-3.5 py-2.5 text-xs text-atelier-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-atelier-brass" />
            <span>
              Chỉ tài khoản <strong className="text-atelier-ivory">Chủ xưởng (Owner)</strong> mới
              có quyền thêm mới, khóa hoặc đặt lại mật khẩu cho tài khoản khác.
            </span>
          </div>
        )}

        {accountsError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
          >
            {accountsError}
          </div>
        )}

        {accountsNotice && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{accountsNotice}</span>
          </div>
        )}

        {/* Create New Admin Account Form (Owner Only) */}
        {isOwner && showCreateForm && (
          <form
            onSubmit={handleCreateAccount}
            className="mt-5 space-y-4 rounded-2xl border border-atelier-brass/45 bg-atelier-bg p-4 sm:p-5"
            noValidate
          >
            <p className="font-display text-xl font-semibold text-atelier-ivory">
              Khởi tạo tài khoản quản trị mới
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="create-acc-name"
                  className="block text-xs font-semibold text-atelier-muted"
                >
                  Họ tên người dùng <span className="text-red-400">*</span>
                </label>
                <input
                  id="create-acc-name"
                  type="text"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Ví dụ: Chị Hương — Điều phối xưởng"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-surface px-3.5 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
                />
              </div>

              <div>
                <label
                  htmlFor="create-acc-email"
                  className="block text-xs font-semibold text-atelier-muted"
                >
                  Email đăng nhập <span className="text-red-400">*</span>
                </label>
                <input
                  id="create-acc-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="quanly@bocghesofabinhduong.vn"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-surface px-3.5 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
                />
              </div>

              <div>
                <label
                  htmlFor="create-acc-password"
                  className="block text-xs font-semibold text-atelier-muted"
                >
                  Mật khẩu khởi tạo (tối thiểu 8 ký tự) <span className="text-red-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="create-acc-password"
                    type={showCreatePwd ? 'text' : 'password'}
                    value={newAccPassword}
                    onChange={(e) => setNewAccPassword(e.target.value)}
                    placeholder="Nhập mật khẩu ban đầu"
                    className="min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-surface pl-3.5 pr-10 py-2 text-sm text-atelier-ivory placeholder:text-atelier-muted/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePwd((p) => !p)}
                    aria-label={showCreatePwd ? 'Ẩn mật khẩu khởi tạo' : 'Hiện mật khẩu khởi tạo'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-atelier-muted hover:text-atelier-ivory"
                  >
                    {showCreatePwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="create-acc-role"
                  className="block text-xs font-semibold text-atelier-muted"
                >
                  Phân quyền hệ thống
                </label>
                <select
                  id="create-acc-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="atelier-select-dark mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-surface px-3.5 py-2 text-sm text-atelier-ivory"
                >
                  <option value="admin">Quản trị viên (Báo giá &amp; Nội dung)</option>
                  <option value="staff">Nhân sự xưởng (Xử lý báo giá)</option>
                  <option value="owner">Chủ xưởng (Toàn quyền hệ thống)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="min-h-[42px] rounded-xl border brass-hairline bg-atelier-surface px-4 py-2 text-xs font-medium text-atelier-muted hover:text-atelier-ivory"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={creatingAcc}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-atelier-brass px-5 py-2 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c] disabled:opacity-60"
              >
                {creatingAcc ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang tạo tài khoản...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Xác nhận tạo tài khoản</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Accounts List */}
        <div className="mt-5 space-y-3">
          {loadingAccounts ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-atelier-bg/60 py-10 text-xs text-atelier-muted">
              <Loader2 className="h-4 w-4 animate-spin text-atelier-brass" />
              <span>Đang tải danh sách tài khoản quản trị...</span>
            </div>
          ) : accounts.length === 0 ? (
            <p className="rounded-xl bg-atelier-bg/60 p-6 text-center text-xs text-atelier-muted">
              Chưa có dữ liệu tài khoản quản trị.
            </p>
          ) : (
            accounts.map((acc) => {
              const isSelf = acc.id === currentAdmin.id;
              const isBusy = busyAccountId === acc.id;
              const isResetOpen = resetTargetId === acc.id;

              return (
                <div
                  key={acc.id}
                  className="rounded-xl border brass-hairline bg-atelier-bg/85 p-4 transition-colors"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-atelier-ivory">{acc.full_name}</p>
                        {isSelf && (
                          <span className="rounded-full bg-atelier-brass/20 border border-atelier-brass/45 px-2 py-0.5 text-[10px] font-semibold text-atelier-brass">
                            Đang đăng nhập
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                            acc.is_active
                              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                              : 'border-red-500/35 bg-red-500/15 text-red-300'
                          }`}
                        >
                          {acc.is_active ? 'Đang hoạt động' : 'Đã tạm khóa'}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-atelier-muted">{acc.email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isOwner && !isSelf ? (
                        <>
                          <select
                            aria-label={`Phân quyền cho ${acc.full_name}`}
                            value={acc.role}
                            disabled={isBusy}
                            onChange={(e) =>
                              void handleChangeRole(acc, e.target.value as AdminRole)
                            }
                            className="atelier-select-dark min-h-[36px] rounded-lg border brass-hairline bg-atelier-surface px-2.5 py-1 text-xs text-atelier-ivory"
                          >
                            <option value="owner">Chủ xưởng</option>
                            <option value="admin">Quản trị viên</option>
                            <option value="staff">Nhân sự xưởng</option>
                          </select>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setResetTargetId(isResetOpen ? null : acc.id);
                              setResetPasswordValue('');
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border brass-hairline bg-atelier-surface px-2.5 py-1 text-xs font-medium text-atelier-ivory hover:border-atelier-brass"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-atelier-brass" />
                            <span>Đặt lại MK</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(acc)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border brass-hairline bg-atelier-surface px-2.5 py-1 text-xs font-medium text-atelier-ivory hover:border-atelier-brass"
                          >
                            {acc.is_active ? (
                              <>
                                <Lock className="h-3.5 w-3.5 text-amber-400" />
                                <span>Khóa</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                                <span>Mở khóa</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteAccount(acc)}
                            aria-label={`Xóa tài khoản ${acc.email}`}
                            className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-200 hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="rounded-lg border brass-hairline bg-atelier-surface px-3 py-1.5 text-xs font-medium text-atelier-brass">
                          {ROLE_LABELS_VI[acc.role]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inline Reset Password Bar for Secondary Member */}
                  {isOwner && !isSelf && isResetOpen && (
                    <div className="mt-3 flex flex-col gap-2 border-t brass-hairline pt-3 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={resetPasswordValue}
                        onChange={(e) => setResetPasswordValue(e.target.value)}
                        placeholder={`Nhập mật khẩu mới cho ${acc.full_name} (tối thiểu 8 ký tự)`}
                        className="min-h-[38px] flex-1 rounded-lg border brass-hairline bg-atelier-surface px-3 py-1.5 text-xs text-atelier-ivory placeholder:text-atelier-muted/50"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleResetMemberPassword(acc)}
                          className="min-h-[38px] rounded-lg bg-atelier-brass px-3.5 py-1.5 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c]"
                        >
                          Lưu mật khẩu mới
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(null);
                            setResetPasswordValue('');
                          }}
                          className="min-h-[38px] rounded-lg border brass-hairline bg-atelier-surface px-3 py-1.5 text-xs text-atelier-muted hover:text-atelier-ivory"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
