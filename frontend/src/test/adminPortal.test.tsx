import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdminAccountsTab } from '../features/admin/AdminAccountsTab';
import { AdminLoginCard } from '../features/admin/AdminLoginCard';
import { AdminOverviewTab } from '../features/admin/AdminOverviewTab';
import { adminApi } from '../services/apiClient';
import type { AdminDashboardSummary } from '../types/domain';

const MOCK_SUMMARY: AdminDashboardSummary = {
  adminProfile: {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'admin@bocghesofabinhduong.vn',
    fullName: 'Mr. Thuận',
    role: 'owner',
  },
  quotes: {
    total: 8,
    newCount: 3,
    contactedCount: 2,
    quotedCount: 1,
    inProgressCount: 1,
    completedCount: 1,
  },
  catalog: {
    totalServices: 5,
    activeServices: 5,
    totalMaterials: 5,
    inStockMaterials: 5,
    totalProjects: 4,
    publishedProjects: 4,
    featuredBeforeAfter: 3,
  },
  recentQuotes: [
    {
      id: 'q-1',
      lead_code: 'BG-2026-0105',
      customer_name: 'Anh Khải — Biệt thự Thuận An',
      phone: '0918888999',
      zalo_phone: '0918888999',
      address_area: 'TP. Thuận An, Bình Dương',
      service_category_id: null,
      service_type_label: 'Bọc Ghế Sofa Gia Đình & Biệt Thự',
      preferred_material_id: null,
      preferred_color_hex: '#9E5A34',
      preferred_style: '',
      customer_notes: 'Cần xem mẫu da bò Ý cuối tuần.',
      photo_paths: ['leads/2026-12/sample.png'],
      photo_signed_urls: ['https://example.com/signed-chair.png?token=abc'],
      customizer_snapshot: null,
      source: 'website_form',
      status: 'new',
      estimated_quote_vnd: 18500000,
      admin_notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
};

describe('Admin Portal UI — Quản Trị Xưởng Mr. Thuận', () => {
  it('AdminLoginCard validates empty credentials in Vietnamese and toggles password visibility', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AdminLoginCard />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Đăng nhập hệ thống quản lý xưởng/i }));
    expect(
      screen.getByText(/Vui lòng nhập đầy đủ Email quản trị và Mật khẩu/i)
    ).toBeInTheDocument();

    const pwdInput = screen.getByLabelText(/^Mật khẩu$/i);
    expect(pwdInput).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: /Hiện mật khẩu/i }));
    expect(pwdInput).toHaveAttribute('type', 'text');
  });

  it('AdminOverviewTab renders workshop KPIs and navigates to selected quote lead', () => {
    const onOpenQuotes = vi.fn();
    render(<AdminOverviewTab summary={MOCK_SUMMARY} onOpenQuotesTab={onOpenQuotes} />);

    expect(screen.getByText('BG-2026-0105')).toBeInTheDocument();
    expect(screen.getByText(/Anh Khải — Biệt thự Thuận An/i)).toBeInTheDocument();
    expect(screen.getByText(/18\.500\.000đ/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('BG-2026-0105'));
    expect(onOpenQuotes).toHaveBeenCalledWith(MOCK_SUMMARY.recentQuotes[0]);
  });

  it('AdminAccountsTab validates password confirmation and renders team account controls for Owner', async () => {
    vi.spyOn(adminApi, 'listAccounts').mockResolvedValueOnce([
      {
        id: MOCK_SUMMARY.adminProfile.id,
        email: MOCK_SUMMARY.adminProfile.email,
        full_name: MOCK_SUMMARY.adminProfile.fullName,
        role: 'owner',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    render(<AdminAccountsTab currentAdmin={MOCK_SUMMARY.adminProfile} />);

    await waitFor(() => {
      expect(screen.getByText('Đang đăng nhập')).toBeInTheDocument();
    });

    // Validate password mismatch in Vietnamese
    fireEvent.change(screen.getByLabelText(/Mật khẩu hiện tại/i, { selector: 'input' }), {
      target: { value: 'OldPass123!' },
    });
    fireEvent.change(
      screen.getByLabelText(/Mật khẩu mới \(tối thiểu 8 ký tự\)/i, { selector: 'input' }),
      {
        target: { value: 'NewStrongPass123!' },
      }
    );
    fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu mới/i, { selector: 'input' }), {
      target: { value: 'MismatchPass123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Lưu mật khẩu mới/i }));
    expect(
      screen.getByText(/Mật khẩu nhập lại chưa trùng khớp với mật khẩu mới/i)
    ).toBeInTheDocument();

    // Open create secondary account form
    fireEvent.click(screen.getByRole('button', { name: /Thêm tài khoản khác/i }));
    expect(screen.getByText(/Khởi tạo tài khoản quản trị mới/i)).toBeInTheDocument();
  });
});
