import type {
  MaterialItem,
  PortfolioProject,
  ServiceCategory,
  SiteSettings,
} from '../types/domain';

export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: 'Bọc Lại Ghế Sofa Bình Dương',
  owner_name: 'Mr. Thuận',
  owner_title: 'Nghệ Nhân Trưởng — Trực Tiếp Khảo Sát & Chế Tác Tại Xưởng',
  hotlines: [
    {
      number: '0985648122',
      display: '0985.648.122',
      zalo: true,
      label: 'Hotline & Zalo Mr. Thuận',
    },
    {
      number: '0974173066',
      display: '0974.173.066',
      zalo: true,
      label: 'Hotline & Zalo Xưởng',
    },
  ],
  workshop_address:
    'Xưởng Chế Tác & Phục Hồi Nội Thất Da Mr. Thuận — Thủ Dầu Một & Thuận An, Bình Dương',
  service_areas: [
    'TP. Thủ Dầu Một',
    'TP. Thuận An',
    'TP. Dĩ An',
    'TP. Tân Uyên',
    'TP. Bến Cát',
    'Bàu Bàng',
    'Bắc Tân Uyên',
    'TP. Hồ Chí Minh',
    'Biên Hòa - Đồng Nai',
  ],
  working_hours: '07:30 – 21:00 (Tất cả các ngày trong tuần, hỗ trợ xem mẫu ngoài giờ hành chính)',
  hero_content: {
    eyebrow: 'Xưởng Chế Tác & Phục Hồi Ghế Da Thủ Công — Mr. Thuận',
    headline: 'Khôi phục thần thái nguyên bản cho từng bộ ghế quý bằng đôi tay người thợ lành nghề',
    subheadline:
      'Chuyên bọc lại ghế sofa, ghế xe hơi, ghế giám đốc và ghế văn phòng bằng da bò Ý, Microfiber và vải nhung nhập khẩu. Mang quyển mẫu tận nhà tại Bình Dương — báo giá gốc trực tiếp tại xưởng.',
    primary_cta: 'Đặt lịch mang mẫu tận nơi',
    secondary_cta: 'Trải nghiệm phòng thử chất liệu 3D',
    hero_image_url: '/assets/hero/atelier-hero-sofa.png',
    stats: [
      { value: '15+ Năm', label: 'Kinh nghiệm tay nghề may đo & phục hồi kết cấu' },
      { value: '3.800+', label: 'Bộ sofa, ghế chủ tịch & nội thất ô tô hoàn thiện' },
      { value: '36 – 60 Tháng', label: 'Bảo hành đường chỉ, bề mặt da & đệm mút D40' },
    ],
  },
  craftsman_bio:
    'Tại xưởng Bọc Lại Ghế Sofa Bình Dương, Mr. Thuận trực tiếp cầm thước đo, kiểm tra từng mối ghép khung gỗ, độ đàn hồi lò xo và tự tay tuyển chọn từng tấm da bò hạt tự nhiên hay vải nỉ nhập khẩu trước khi lên rập may.',
  warranty_badges: [
    {
      title: 'Giá gốc trực tiếp tại xưởng',
      description:
        'Không qua showroom trung gian, tối ưu 25–35% chi phí so với mua mới cùng phân khúc chất liệu.',
    },
    {
      title: 'Mang quyển mẫu tận nơi miễn phí',
      description:
        'Mr. Thuận trực tiếp mang hơn 200 mẫu da bò, Microfiber, vải nỉ đến tận nhà/văn phòng tại Bình Dương để ướm thử ánh sáng thực tế.',
    },
    {
      title: 'Phục hồi kết cấu từ gốc',
      description:
        'Gia cố khung gỗ tự nhiên, cân chỉnh dây đai lò xo và nâng cấp mút đúc lạnh D40 chống xẹp lún trước khi bọc mới.',
    },
    {
      title: 'Phiếu bảo hành rõ ràng 3–5 năm',
      description:
        'Cam kết đúng chủng loại da/vải đã ký duyệt mẫu, bảo hành tận nhà nhanh chóng trong vòng 24 giờ.',
    },
  ],
  workflow_steps: [
    {
      step: '01',
      title: 'Gửi ảnh ghế qua Zalo hoặc Website',
      description:
        'Chụp 2–3 góc ghế hiện tại gửi qua Zalo 0985.648.122 / 0974.173.066 hoặc biểu mẫu trực tuyến để nhận khoảng giá sơ bộ trong 10 phút.',
    },
    {
      step: '02',
      title: 'Mr. Thuận mang mẫu tư vấn tận nơi',
      description:
        'Khảo sát thực tế khung sườn, độ lún đệm mút và tư vấn chọn màu da/vải hài hòa với nội thất hoàn toàn miễn phí tại Bình Dương & vùng lân cận.',
    },
    {
      step: '03',
      title: 'Phục hồi kết cấu & may bọc tại xưởng',
      description:
        'Tháo lớp vỏ cũ, xử lý khung gỗ – lò xo – mút D40, cắt may chuẩn form trên máy khâu da chuyên dụng với đường chỉ đôi sắc nét.',
    },
    {
      step: '04',
      title: 'Bàn giao tận nhà & kích hoạt bảo hành',
      description:
        'Vận chuyển bọc lót cẩn thận, nghiệm thu từng đường kim mũi chỉ tại nhà khách hàng và trao phiếu bảo hành chính thức từ Mr. Thuận.',
    },
  ],
  seo_meta: {
    title: 'Bọc Lại Ghế Sofa Bình Dương — Mr. Thuận',
    description: 'Chuyên bọc ghế sofa da bò thật, ghế xe hơi, ghế giám đốc tại Bình Dương.',
  },
};

export const FALLBACK_SERVICES: ServiceCategory[] = [
  {
    id: 'fallback-svc-sofa',
    slug: 'boc-ghe-sofa-cao-cap',
    title_vi: 'Bọc Ghế Sofa Gia Đình & Biệt Thự',
    subtitle_vi: 'Sofa góc chữ L, Sofa băng hiện đại, Chesterfield & Tân cổ điển rút múi thủ công',
    summary_vi:
      'May đo chuẩn từng đường cong tay vịn, nâng cấp mút đúc lạnh D40 êm sâu và bọc mới bằng da bò Ý hoặc vải nỉ nhập khẩu.',
    description_vi:
      'Dành cho các bộ ghế sofa phòng khách có khung gỗ tốt nhưng lớp da/vải bề mặt đã bong tróc hoặc đệm ngồi xẹp lún.',
    highlights: [
      'Kiểm tra & gia cố miễn phí khung sườn gỗ tự nhiên, chống kêu cót két',
      'Thay mới hoặc đắp bổ sung mút đúc lạnh D40 giữ chuẩn phom vuông vắn',
      'Đường chỉ khâu đôi nổi gân tinh xảo bằng chỉ dù chịu lực chuyên dụng',
    ],
    pricing_tiers: [
      {
        tier: 'Vải nỉ / Bố dệt nhập khẩu Hàn - Bỉ',
        range: 'Từ 3.200.000đ – 6.800.000đ / bộ',
        warranty: '24 – 36 tháng',
      },
      {
        tier: 'Da Microfiber / Nappa cao cấp chống trầy',
        range: 'Từ 5.500.000đ – 11.500.000đ / bộ',
        warranty: '36 – 48 tháng',
      },
      {
        tier: 'Da bò thật nhập khẩu Ý / Brazil nguyên tấm',
        range: 'Từ 14.500.000đ – 32.000.000đ / bộ',
        warranty: '60 tháng',
      },
    ],
    price_from_vnd: 3200000,
    price_note_vi: 'Báo giá chính xác theo kích thước thực tế & chất liệu khách chọn tận nhà',
    warranty_months: 48,
    turnaround_days: '2 – 4 ngày',
    cover_image_url: '/assets/services/service-sofa-luxury.png',
    gallery_urls: [],
    model_3d_preset: 'sofa',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'fallback-svc-car',
    slug: 'boc-da-ghe-xe-hoi',
    title_vi: 'Bọc Da Ghế Xe Hơi & Nội Thất Ô Tô',
    subtitle_vi: 'May bọc ghế ô tô 4 – 7 chỗ, độ form thương gia, khâu vô lăng & taplo',
    summary_vi:
      'Thiết kế phối màu cá nhân hóa chuẩn phom ôm lưng công thái học, đục lỗ thoáng khí CNC và chỉ khâu tương phản sắc nét.',
    description_vi: 'Nâng tầm khoang lái bằng da Nappa Microfiber chịu nhiệt hoặc da bò thuộc chuyên dụng.',
    highlights: [
      'Cắt rập chuẩn từng dòng xe 4–7 chỗ, tương thích túi khí hông ghế',
      'Đục lỗ kim thoáng khí vùng lưng & đệm ngồi, không mùi hắc',
    ],
    pricing_tiers: [
      { tier: 'Da Nappa cao cấp (5–7 chỗ)', range: 'Từ 7.500.000đ – 12.900.000đ', warranty: '48 tháng' },
    ],
    price_from_vnd: 4200000,
    price_note_vi: 'Đã bao gồm công tháo lắp chuẩn kỹ thuật điện & cảm biến ghế',
    warranty_months: 48,
    turnaround_days: '1 – 2 ngày',
    cover_image_url: '/assets/services/service-car-seat.png',
    gallery_urls: [],
    model_3d_preset: 'car_seat',
    display_order: 2,
    is_active: true,
  },
];

export const FALLBACK_MATERIALS: MaterialItem[] = [
  {
    id: 'fallback-mat-cognac',
    code: 'IT-COWHIDE-COGNAC',
    name_vi: 'Da Bò Thật Mastrotto Nguyên Hạt',
    category: 'cowhide_leather',
    origin_vi: 'Nhập khẩu Ý (Vicenza, Italy)',
    description_vi:
      'Da bò thuộc thảo mộc giữ nguyên vân hạt tự nhiên, dày 1.3–1.5mm, chạm vào mát dịu và lên nước bóng ấm theo thời gian.',
    color_name_vi: 'Nâu Da Bò Cognac',
    color_hex: '#9E5A34',
    swatch_image_url: '/assets/materials/macro-cowhide-cognac.png',
    pbr_config: {
      textureType: 'cowhide',
      roughness: 0.44,
      metalness: 0.02,
      normalScale: 1.15,
      clearcoat: 0.18,
      clearcoatRoughness: 0.38,
      sheen: 0.12,
      sheenRoughness: 0.6,
      grainScale: 7,
    },
    swatches_json: [
      { name_vi: 'Nâu Da Bò Cognac', hex: '#9E5A34', code: 'CG-01' },
      { name_vi: 'Đen Cà Phê Espresso', hex: '#2A1E1A', code: 'ES-02' },
      { name_vi: 'Kem Ngà Ivory Ý', hex: '#DFD3C3', code: 'IV-04' },
    ],
    specs_json: {
      thickness_mm: '1.3 – 1.5 mm',
      abrasion_cycles: '100.000+ chu kỳ',
      water_resistant: 'Kháng thấm tự nhiên',
    },
    warranty_months: 60,
    price_tier: 'bespoke',
    in_stock: true,
    is_featured: true,
    display_order: 1,
  },
  {
    id: 'fallback-mat-velvet',
    code: 'BE-VELVET-CHARCOAL',
    name_vi: 'Vải Nhung Tuyết Hoàng Gia Kháng Bẩn',
    category: 'velvet',
    origin_vi: 'Nhập khẩu Bỉ (Belgium)',
    description_vi: 'Sợi nhung mật độ cao phủ Nano trượt nước Easy-Clean.',
    color_name_vi: 'Xám Than Chì Charcoal',
    color_hex: '#383A3F',
    swatch_image_url: '/assets/materials/macro-velvet-charcoal.png',
    pbr_config: {
      textureType: 'velvet',
      roughness: 0.72,
      metalness: 0,
      normalScale: 0.45,
      clearcoat: 0,
      clearcoatRoughness: 0.8,
      sheen: 1.0,
      sheenRoughness: 0.32,
      grainScale: 18,
    },
    swatches_json: [
      { name_vi: 'Xám Than Chì Charcoal', hex: '#383A3F', code: 'VV-01' },
      { name_vi: 'Xanh Lục Bảo Emerald', hex: '#1E463B', code: 'VV-02' },
    ],
    specs_json: {
      thickness_mm: '420 gsm',
      water_resistant: 'Phủ Nano trượt nước',
    },
    warranty_months: 36,
    price_tier: 'premium',
    in_stock: true,
    is_featured: true,
    display_order: 2,
  },
];

export const FALLBACK_PROJECTS: PortfolioProject[] = [
  {
    id: 'fallback-prj-1',
    slug: 'phuc-hoi-sofa-goc-l-da-bo-y-chanh-nghia',
    title_vi: 'Phục Hồi Sofa Góc Chữ L Da Bò Ý Nguyên Tấm',
    client_area_vi: 'Biệt thự KDC Chánh Nghĩa, TP. Thủ Dầu Một',
    service_category_id: 'fallback-svc-sofa',
    material_id: 'fallback-mat-cognac',
    style: 'modern_minimalist',
    summary_vi:
      'Bộ sofa góc 3m2 khung gỗ sồi nhập khẩu được thay mút D40 và bọc toàn phần da bò Ý tông Nâu Cognac.',
    craftsman_notes_vi:
      'Đan lại hệ dây đai đàn hồi kép, thay lõi đệm ngồi mút đúc lạnh D40 phủ gòn tơ 3cm.',
    restoration_work: [
      'Vệ sinh khử khuẩn khung sườn gỗ sồi',
      'Nâng cấp lõi mút đúc lạnh D40 chống xẹp lún',
      'Cắt may da bò thật Mastrotto Ý màu Cognac',
    ],
    before_image_url: '/assets/before-after/sofa-before.png',
    after_image_url: '/assets/before-after/sofa-after.png',
    gallery_urls: [],
    duration_days: 4,
    is_before_after_featured: true,
    is_featured: true,
    enable_3d_preview: true,
    model_3d_config: {
      preset: 'sofa',
      defaultMaterialCode: 'IT-COWHIDE-COGNAC',
      defaultColorHex: '#9E5A34',
    },
    completed_at: '2026-10-18',
    display_order: 1,
    is_published: true,
  },
];
