import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdminLoginCard } from '../features/admin/AdminLoginCard';
import { AdminOverviewTab } from '../features/admin/AdminOverviewTab';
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
});
