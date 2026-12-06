import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { FloatingContactDock } from '../components/conversion/FloatingContactDock';
import {
  FALLBACK_MATERIALS,
  FALLBACK_SERVICES,
  FALLBACK_SITE_SETTINGS,
} from '../data/fallbackCatalog';
import { MaterialExplorerSection } from '../features/materials/MaterialExplorerSection';
import { QuoteBookingSection } from '../features/quote/QuoteBookingSection';

describe('Customer Portal UI — Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)', () => {
  it('BeforeAfterSlider supports accessible keyboard comparison controls', () => {
    render(
      <BeforeAfterSlider
        beforeUrl="/assets/before-after/sofa-before.png"
        afterUrl="/assets/before-after/sofa-after.png"
        title="Sofa Góc Chữ L"
      />
    );

    const slider = screen.getByRole('slider', {
      name: /Kéo so sánh trước và sau phục hồi cho Sofa Góc Chữ L/i,
    });
    expect(slider).toHaveAttribute('aria-valuenow', '52');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider).toHaveAttribute('aria-valuenow', '57');

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(slider).toHaveAttribute('aria-valuenow', '52');
  });

  it('FloatingContactDock exposes accurate click-to-call and Zalo links for both hotlines', () => {
    render(<FloatingContactDock settings={FALLBACK_SITE_SETTINGS} />);

    const allLinks = screen.getAllByRole('link');
    const hrefs = allLinks.map((a) => a.getAttribute('href'));

    expect(hrefs).toContain('tel:0985648122');
    expect(hrefs).toContain('tel:0974173066');
    expect(hrefs).toContain('https://zalo.me/0985648122');
    expect(hrefs).toContain('https://zalo.me/0974173066');
  });

  it('MaterialExplorerSection switches swatch colors, shows workshop note, and triggers 3D preview', () => {
    const onPreview3d = vi.fn();
    const onSelectQuote = vi.fn();

    render(
      <MaterialExplorerSection
        materials={FALLBACK_MATERIALS}
        onPreviewMaterialIn3d={onPreview3d}
        onSelectMaterialForQuote={onSelectQuote}
      />
    );

    expect(screen.getAllByText(/Da Bò Thật Mastrotto Nguyên Hạt/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Chú thích mẫu màu:/i)).toBeInTheDocument();

    // Select a secondary color swatch (Kem Ngà Ivory Ý)
    const ivorySwatchBtn = screen.getByRole('radio', { name: /Kem Ngà Ivory Ý/i });
    fireEvent.click(ivorySwatchBtn);
    expect(ivorySwatchBtn).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Mã mẫu: IV-04/i)).toBeInTheDocument();

    // Trigger 3D preview with selected Ivory swatch
    fireEvent.click(screen.getByRole('button', { name: /Ướm thử mẫu Kem Ngà Ivory Ý lên ghế 3D/i }));
    expect(onPreview3d).toHaveBeenCalledTimes(1);
    expect(onPreview3d.mock.calls[0]?.[1]).toMatchObject({
      name_vi: 'Kem Ngà Ivory Ý',
      hex: '#DFD3C3',
      code: 'IV-04',
    });

    // Filter to Velvet
    fireEvent.click(screen.getByRole('button', { name: /Vải nhung tuyết Bỉ/i }));
    expect(screen.getAllByText(/Vải Nhung Tuyết Hoàng Gia Kháng Bẩn/i).length).toBeGreaterThan(0);
  });

  it('QuoteBookingSection validates Vietnamese fields and renders attached 3D configuration', () => {
    const onClear = vi.fn();
    render(
      <QuoteBookingSection
        settings={FALLBACK_SITE_SETTINGS}
        services={FALLBACK_SERVICES}
        materials={FALLBACK_MATERIALS}
        preselectedServiceId=""
        customizerSelection={{
          preset: 'sofa',
          presetLabelVi: 'Ghế Sofa Góc Luxury',
          materialId: FALLBACK_MATERIALS[0].id,
          materialCode: 'IT-COWHIDE-COGNAC',
          materialNameVi: 'Da Bò Thật Mastrotto Nguyên Hạt',
          colorNameVi: 'Nâu Da Bò Cognac',
          colorHex: '#9E5A34',
          stitchingContrast: true,
        }}
        onClearCustomizerSelection={onClear}
      />
    );

    expect(screen.getByText(/Đang đính kèm cấu hình chất liệu đã chọn/i)).toBeInTheDocument();
    expect(screen.getByText(/Ghế Sofa Góc Luxury — Da Bò Thật Mastrotto Nguyên Hạt/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Gửi yêu cầu báo giá & Đặt lịch xem mẫu miễn phí/i })
    );

    expect(screen.getByText(/Vui lòng nhập họ tên của bạn/i)).toBeInTheDocument();
    expect(screen.getByText(/Vui lòng nhập số điện thoại hợp lệ/i)).toBeInTheDocument();
  });
});
