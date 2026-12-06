import {
  Briefcase,
  ClipboardList,
  ExternalLink,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/apiClient';
import { supabase } from '../../services/supabaseClient';
import type { AdminDashboardSummary, AdminQuoteItem } from '../../types/domain';
import { AdminAccountsTab } from './AdminAccountsTab';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminMaterialsTab } from './AdminMaterialsTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminProjectsTab } from './AdminProjectsTab';
import { AdminQuotesTab } from './AdminQuotesTab';
import { AdminServicesTab } from './AdminServicesTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTabId =
  | 'overview'
  | 'quotes'
  | 'services'
  | 'projects'
  | 'materials'
  | 'settings'
  | 'accounts';

const NAV_TABS: Array<{ id: AdminTabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Tổng quan xưởng', icon: LayoutDashboard },
  { id: 'quotes', label: 'Báo giá & Khách hàng', icon: ClipboardList },
  { id: 'services', label: 'Dịch vụ chế tác', icon: Wrench },
  { id: 'projects', label: 'Công trình & Trước/Sau', icon: Briefcase },
  { id: 'materials', label: 'Chất liệu & PBR 3D', icon: Layers },
  { id: 'settings', label: 'Cấu hình Website', icon: Settings },
  { id: 'accounts', label: 'Tài khoản & Bảo mật', icon: KeyRound },
];

export default function AdminPortal() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [authError, setAuthError] = useState('');
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [focusedQuote, setFocusedQuote] = useState<AdminQuoteItem | null>(null);

  const loadDashboardSummary = useCallback(async () => {
    try {
      const data = await adminApi.getDashboardSummary();
      setSummary(data);
      setAuthError('');
    } catch (err) {
      setSummary(null);
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Tài khoản không có quyền truy cập quản trị xưởng.'
      );
      await supabase.auth.signOut();
      setHasSession(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data.session) {
        setHasSession(true);
        await loadDashboardSummary();
      }
      if (mounted) setCheckingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const signedIn = Boolean(session);
      setHasSession(signedIn);
      if (signedIn) {
        void loadDashboardSummary();
      } else {
        setSummary(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadDashboardSummary]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-atelier-bg text-atelier-ivory">
        <Loader2 className="h-7 w-7 animate-spin text-atelier-brass mr-3" />
        <span className="text-sm">Đang kiểm tra phiên đăng nhập quản trị...</span>
      </div>
    );
  }

  if (!hasSession || !summary) {
    return <AdminLoginCard externalError={authError} />;
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-atelier-bg text-atelier-ivory">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b brass-hairline bg-atelier-surface/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-bg stitched-border font-display text-xl font-bold text-atelier-brass">
              T
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl sm:text-2xl font-semibold text-atelier-ivory">
                Hệ Thống Quản Trị Xưởng — Mr. Thuận
              </h1>
              <p className="truncate text-xs text-atelier-muted">
                Xin chào <strong className="text-atelier-brass">{summary.adminProfile.fullName}</strong> (
                {summary.adminProfile.email})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('accounts')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === 'accounts'
                  ? 'border-atelier-brass bg-atelier-brass/20 text-atelier-ivory'
                  : 'brass-hairline bg-atelier-bg text-atelier-ivory hover:border-atelier-brass'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 shrink-0 text-atelier-brass" />
              <span>Đổi mật khẩu / Tài khoản</span>
            </button>
            <Link
              to="/"
              target="_blank"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-atelier-brass" />
              <span>Xem Website khách hàng</span>
            </Link>
            <button
              type="button"
              onClick={() => void supabase.auth.signOut()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Container */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Phân hệ quản trị xưởng"
            className="flex gap-2 overflow-x-auto rounded-2xl bg-atelier-surface p-2.5 atelier-panel no-scrollbar lg:flex-col"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isAct = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-[44px] shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors ${
                    isAct
                      ? 'bg-atelier-brass text-atelier-bg font-semibold'
                      : 'text-atelier-muted hover:bg-atelier-elevated hover:text-atelier-ivory'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'quotes' && summary.quotes.newCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isAct ? 'bg-atelier-bg text-atelier-brass' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {summary.quotes.newCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Tab View */}
        <section className="lg:col-span-9">
          {activeTab === 'overview' && (
            <AdminOverviewTab
              summary={summary}
              onOpenQuotesTab={(quote) => {
                if (quote) setFocusedQuote(quote);
                setActiveTab('quotes');
              }}
            />
          )}
          {activeTab === 'quotes' && (
            <AdminQuotesTab
              initialSelectedQuote={focusedQuote}
              onChanged={() => void loadDashboardSummary()}
            />
          )}
          {activeTab === 'services' && (
            <AdminServicesTab onChanged={() => void loadDashboardSummary()} />
          )}
          {activeTab === 'projects' && (
            <AdminProjectsTab onChanged={() => void loadDashboardSummary()} />
          )}
          {activeTab === 'materials' && (
            <AdminMaterialsTab onChanged={() => void loadDashboardSummary()} />
          )}
          {activeTab === 'settings' && <AdminSettingsTab />}
          {activeTab === 'accounts' && (
            <AdminAccountsTab
              currentAdmin={summary.adminProfile}
              onChanged={() => void loadDashboardSummary()}
            />
          )}
        </section>
      </div>
    </div>
  );
}
