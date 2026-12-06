-- =============================================================================
-- Seed Data: seed_data.sql
-- Project  : Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)
-- Purpose  : Authentic 100% Vietnamese luxury craftsmanship catalog & settings
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Singleton Site Settings (Mr. Thuận — Bình Dương)
-- -----------------------------------------------------------------------------
INSERT INTO public.site_settings (
  id,
  brand_name,
  owner_name,
  owner_title,
  hotlines,
  workshop_address,
  service_areas,
  working_hours,
  hero_content,
  craftsman_bio,
  warranty_badges,
  workflow_steps,
  seo_meta
)
VALUES (
  1,
  'Bọc Lại Ghế Sofa Bình Dương',
  'Mr. Thuận',
  'Nghệ Nhân Trưởng — Trực Tiếp Khảo Sát & Chế Tác Tại Xưởng',
  '[
    {"number": "0985648122", "display": "0985.648.122", "zalo": true, "label": "Hotline & Zalo Mr. Thuận"},
    {"number": "0974173066", "display": "0974.173.066", "zalo": true, "label": "Hotline & Zalo Xưởng"}
  ]'::jsonb,
  'Xưởng Chế Tác & Phục Hồi Nội Thất Da Mr. Thuận — Thủ Dầu Một & Thuận An, Bình Dương',
  '["TP. Thủ Dầu Một", "TP. Thuận An", "TP. Dĩ An", "TP. Tân Uyên", "TP. Bến Cát", "Bàu Bàng", "Bắc Tân Uyên", "TP. Hồ Chí Minh", "Biên Hòa - Đồng Nai"]'::jsonb,
  '07:30 – 21:00 (Tất cả các ngày trong tuần, hỗ trợ xem mẫu ngoài giờ hành chính)',
  '{
    "eyebrow": "Xưởng Chế Tác & Phục Hồi Ghế Da Thủ Công — Mr. Thuận",
    "headline": "Khôi phục thần thái nguyên bản cho từng bộ ghế quý bằng đôi tay người thợ lành nghề",
    "subheadline": "Chuyên bọc lại ghế sofa, ghế xe hơi, ghế giám đốc và ghế văn phòng bằng da bò Ý, Microfiber và vải nhung nhập khẩu. Mang quyển mẫu tận nhà tại Bình Dương — báo giá gốc trực tiếp tại xưởng.",
    "primary_cta": "Đặt lịch mang mẫu tận nơi",
    "secondary_cta": "Trải nghiệm phòng thử chất liệu 3D",
    "hero_image_url": "/assets/hero/atelier-hero-sofa.png",
    "stats": [
      {"value": "15+ Năm", "label": "Kinh nghiệm tay nghề may đo & phục hồi kết cấu"},
      {"value": "3.800+", "label": "Bộ sofa, ghế chủ tịch & nội thất ô tô hoàn thiện"},
      {"value": "36 – 60 Tháng", "label": "Bảo hành đường chỉ, bề mặt da & đệm mút D40"}
    ]
  }'::jsonb,
  'Tại xưởng Bọc Lại Ghế Sofa Bình Dương, Mr. Thuận trực tiếp cầm thước đo, kiểm tra từng mối ghép khung gỗ, độ đàn hồi lò xo và tự tay tuyển chọn từng tấm da bò hạt tự nhiên hay vải nỉ nhập khẩu trước khi lên rập may. Không qua trung gian thương mại, khách hàng làm việc thẳng với người thợ chịu trách nhiệm cuối cùng về độ căng phẳng của múi ghế, độ sắc sảo của đường chỉ khâu đôi và sự êm ái bền bỉ suốt nhiều năm sử dụng.',
  '[
    {"title": "Giá gốc trực tiếp tại xưởng", "description": "Không qua showroom trung gian, tối ưu 25–35% chi phí so với mua mới cùng phân khúc chất liệu."},
    {"title": "Mang quyển mẫu tận nơi miễn phí", "description": "Mr. Thuận trực tiếp mang hơn 200 mẫu da bò, Microfiber, vải nỉ đến tận nhà/văn phòng tại Bình Dương để ướm thử ánh sáng thực tế."},
    {"title": "Phục hồi kết cấu từ gốc", "description": "Gia cố khung gỗ tự nhiên, cân chỉnh dây đai lò xo và nâng cấp mút đúc lạnh D40 chống xẹp lún trước khi bọc mới."},
    {"title": "Phiếu bảo hành rõ ràng 3–5 năm", "description": "Cam kết đúng chủng loại da/vải đã ký duyệt mẫu, bảo hành tận nhà nhanh chóng trong vòng 24 giờ."}
  ]'::jsonb,
  '[
    {"step": "01", "title": "Gửi ảnh ghế qua Zalo hoặc Website", "description": "Chụp 2–3 góc ghế hiện tại gửi qua Zalo 0985.648.122 / 0974.173.066 hoặc biểu mẫu trực tuyến để nhận khoảng giá sơ bộ trong 10 phút."},
    {"step": "02", "title": "Mr. Thuận mang mẫu tư vấn tận nơi", "description": "Khảo sát thực tế khung sườn, độ lún đệm mút và tư vấn chọn màu da/vải hài hòa với nội thất hoàn toàn miễn phí tại Bình Dương & vùng lân cận."},
    {"step": "03", "title": "Phục hồi kết cấu & may bọc tại xưởng", "description": "Tháo lớp vỏ cũ, xử lý khung gỗ – lò xo – mút D40, cắt may chuẩn form trên máy khâu da chuyên dụng với đường chỉ đôi sắc nét."},
    {"step": "04", "title": "Bàn giao tận nhà & kích hoạt bảo hành", "description": "Vận chuyển bọc lót cẩn thận, nghiệm thu từng đường kim mũi chỉ tại nhà khách hàng và trao phiếu bảo hành chính thức từ Mr. Thuận."}
  ]'::jsonb,
  '{
    "title": "Bọc Lại Ghế Sofa Bình Dương — Mr. Thuận | Sofa, Ghế Xe Hơi, Ghế Giám Đốc",
    "description": "Xưởng Mr. Thuận chuyên bọc lại ghế sofa da bò thật, ghế xe hơi, ghế giám đốc, ghế văn phòng và phục hồi đệm mút tại Bình Dương. Hotline/Zalo: 0985.648.122 – 0974.173.066."
  }'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  brand_name = EXCLUDED.brand_name,
  owner_name = EXCLUDED.owner_name,
  owner_title = EXCLUDED.owner_title,
  hotlines = EXCLUDED.hotlines,
  workshop_address = EXCLUDED.workshop_address,
  service_areas = EXCLUDED.service_areas,
  working_hours = EXCLUDED.working_hours,
  hero_content = EXCLUDED.hero_content,
  craftsman_bio = EXCLUDED.craftsman_bio,
  warranty_badges = EXCLUDED.warranty_badges,
  workflow_steps = EXCLUDED.workflow_steps,
  seo_meta = EXCLUDED.seo_meta;

-- -----------------------------------------------------------------------------
-- 2. Service Categories (5 Comprehensive Craftsmanship Offerings)
-- -----------------------------------------------------------------------------
INSERT INTO public.service_categories (
  slug, title_vi, subtitle_vi, summary_vi, description_vi,
  highlights, pricing_tiers, price_from_vnd, price_note_vi,
  warranty_months, turnaround_days, cover_image_url, model_3d_preset, display_order, is_active
)
VALUES
(
  'boc-ghe-sofa-cao-cap',
  'Bọc Ghế Sofa Gia Đình & Biệt Thự',
  'Sofa góc chữ L, Sofa băng hiện đại, Chesterfield & Tân cổ điển rút múi thủ công',
  'May đo chuẩn từng đường cong tay vịn, nâng cấp mút đúc lạnh D40 êm sâu và bọc mới bằng da bò Ý hoặc vải nỉ nhập khẩu.',
  'Dành cho các bộ ghế sofa phòng khách có khung gỗ tốt nhưng lớp da/vải bề mặt đã bong tróc, bạc màu hoặc đệm ngồi xẹp lún. Mr. Thuận trực tiếp tháo rập theo form gốc, gia cố lại toàn bộ mộng gỗ – lò xo – dây đai thun Ý trước khi căng bọc chất liệu mới.',
  '["Kiểm tra & gia cố miễn phí khung sườn gỗ tự nhiên, chống kêu cót két", "Thay mới hoặc đắp bổ sung mút đúc lạnh D40 / lông vũ êm ái, giữ chuẩn phom vuông vắn", "Đường chỉ khâu đôi nổi gân tinh xảo bằng chỉ dù chịu lực chuyên dụng", "Miễn phí vận chuyển hai chiều khu vực Thủ Dầu Một, Thuận An, Dĩ An, Bến Cát, Tân Uyên"]'::jsonb,
  '[
    {"tier": "Vải nỉ / Bố dệt nhập khẩu Hàn - Bỉ", "range": "Từ 3.200.000đ – 6.800.000đ / bộ", "warranty": "24 – 36 tháng"},
    {"tier": "Da Microfiber / Nappa cao cấp chống trầy", "range": "Từ 5.500.000đ – 11.500.000đ / bộ", "warranty": "36 – 48 tháng"},
    {"tier": "Da bò thật nhập khẩu Ý / Brazil nguyên tấm", "range": "Từ 14.500.000đ – 32.000.000đ / bộ", "warranty": "60 tháng"}
  ]'::jsonb,
  3200000,
  'Báo giá chính xác theo kích thước thực tế & chất liệu khách chọn tận nhà',
  48,
  '2 – 4 ngày',
  '/assets/services/service-sofa-luxury.png',
  'sofa',
  1,
  true
),
(
  'boc-da-ghe-xe-hoi',
  'Bọc Da Ghế Xe Hơi & Nội Thất Ô Tô',
  'May bọc ghế ô tô 4 – 7 chỗ, độ form thương gia, khâu vô lăng, taplo & trần da lộn',
  'Thiết kế phối màu cá nhân hóa chuẩn phom ôm lưng công thái học, đục lỗ thoáng khí CNC và chỉ khâu tương phản sắc nét.',
  'Nâng tầm khoang lái từ sedan, SUV 7 chỗ đến xe sang bằng da Nappa Microfiber chịu nhiệt hoặc da bò thuộc chuyên dụng cho ngành ô tô (không mùi hắc, thoáng lưng khi di chuyển đường dài dưới nắng nóng miền Nam).',
  '["Cắt rập chuẩn từng dòng xe Toyota, Mazda, Hyundai, Ford, Mercedes, BMW, Lexus", "Đục lỗ kim thoáng khí vùng lưng & đệm ngồi, tương thích hoàn toàn túi khí hông ghế", "Tùy chọn thêu/khâu quả trám Bespoke, viền chỉ màu thể thao hoặc sang trọng", "Thi công gọn gàng trong ngày hoặc hỗ trợ lắp đặt tận nhà tại Bình Dương"]'::jsonb,
  '[
    {"tier": "Da Microfiber ô tô tiêu chuẩn (Xe 4–5 chỗ)", "range": "Từ 4.200.000đ – 6.800.000đ", "warranty": "36 tháng"},
    {"tier": "Da Nappa cao cấp siêu mịn thoáng khí (Xe 5–7 chỗ)", "range": "Từ 7.500.000đ – 12.900.000đ", "warranty": "48 tháng"},
    {"tier": "Da bò thật nhập khẩu chuyên dụng Automotive", "range": "Từ 15.500.000đ – 28.000.000đ", "warranty": "60 tháng"}
  ]'::jsonb,
  4200000,
  'Đã bao gồm công tháo lắp chuẩn kỹ thuật điện & cảm biến ghế',
  48,
  '1 – 2 ngày',
  '/assets/services/service-car-seat.png',
  'car_seat',
  2,
  true
),
(
  'boc-ghe-giam-doc',
  'Bọc Lại Ghế Giám Đốc & Chủ Tịch',
  'Phục hồi ghế lãnh đạo da bò thật, ghế ốp gỗ tự nhiên & đệm công thái học uy quyền',
  'Giữ trọn phom dáng bề thế của ghế lãnh đạo, nâng cấp đệm mút đàn hồi đa tầng và thay thế phụ kiện ben hơi – chân gỗ chính hãng.',
  'Những chiếc ghế giám đốc cao cấp thường có bộ khung gỗ uốn và cơ cấu ngả lưng rất giá trị nhưng lớp da dễ nổ, bong tróc sau vài năm ngồi máy lạnh. Mr. Thuận phục hồi tỉ mỉ từng múi rút khuy, bọc tay vịn và bảo dưỡng toàn bộ cơ cấu ngả.',
  '["Tạo phom đệm phồng dày dặn ở tựa đầu, đệm lưng thắt lưng và gác chân", "Bọc da bò thật hoặc da Nappa mềm mịn, mát lưng suốt ngày làm việc dài", "Kiểm tra, tra dầu và thay mới ty hơi, mâm ngả, bánh xe chịu lực êm ái", "Nhận – giao ghế tận phòng làm việc ngoài giờ hoặc cuối tuần không gián đoạn công việc"]'::jsonb,
  '[
    {"tier": "Bọc da Microfiber cao cấp cho ghế Giám đốc", "range": "Từ 1.450.000đ – 2.600.000đ / ghế", "warranty": "36 tháng"},
    {"tier": "Bọc da bò thật Ý mặt tiếp xúc / toàn phần", "range": "Từ 3.200.000đ – 6.500.000đ / ghế", "warranty": "60 tháng"}
  ]'::jsonb,
  1450000,
  'Nhận bọc lẻ từ 01 ghế lãnh đạo tận nơi tại Bình Dương',
  48,
  '1 – 2 ngày',
  '/assets/services/service-executive-chair.png',
  'executive_chair',
  3,
  true
),
(
  'boc-ghe-van-phong-chuyen-dung',
  'Ghế Văn Phòng, Ghế Massage & Chuyên Dụng',
  'Ghế xoay nhân viên, phòng họp, ghế massage toàn thân, bàn ăn, cafe, karaoke & vách đầu giường',
  'Giải pháp đồng bộ thẩm mỹ và tiết kiệm ngân sách lớn cho doanh nghiệp, khu công nghiệp Bình Dương cũng như gia đình.',
  'Đáp ứng linh hoạt từ đơn hàng lẻ ghế bàn ăn, ghế massage tại gia đến hợp đồng bọc mới hàng trăm ghế xoay văn phòng, phòng họp cho các công ty tại VSIP 1, VSIP 2, Mỹ Phước, Sóng Thần, Đồng An — có xuất hóa đơn và thi công trực tiếp tại văn phòng.',
  '["Thi công nhanh tại chỗ cho văn phòng & doanh nghiệp vào cuối tuần", "May bộ áo da chuẩn khớp túi khí co bóp cho các dòng ghế Massage cao cấp", "Bọc ghế bàn ăn, băng ghế nhà hàng, lounge cafe chống bám bẩn – dễ vệ sinh", "Chiết khấu đặc biệt theo số lượng lớn cho văn phòng & chuỗi cửa hàng"]'::jsonb,
  '[
    {"tier": "Ghế xoay văn phòng / Ghế bàn ăn", "range": "Từ 280.000đ – 750.000đ / ghế", "warranty": "24 tháng"},
    {"tier": "Bọc lại toàn bộ da ghế Massage chuyên dụng", "range": "Từ 2.800.000đ – 5.500.000đ / máy", "warranty": "36 tháng"}
  ]'::jsonb,
  280000,
  'Báo giá ưu đãi đặc biệt cho văn phòng & KCN tại Bình Dương',
  24,
  'Trong ngày – 3 ngày',
  '/assets/services/service-office-restoration.png',
  'office_chair',
  4,
  true
),
(
  'phuc-hoi-ket-cau-nang-cap-dem-mut',
  'Phục Hồi Kết Cấu & Cải Thiện Độ Êm',
  'Gia cố khung sườn gỗ, thay lò xo túi – dây đai Ý, nâng cấp mút D40 & phục hồi bề mặt da',
  'Trả lại độ nâng đỡ cột sống vững chãi và độ nảy êm ái vượt trội hơn cả lúc mới mua cho những bộ ghế kỷ niệm giá trị.',
  'Không chỉ thay lớp áo bên ngoài, giá trị cốt lõi tạo nên uy tín của Mr. Thuận nằm ở kỹ thuật xử lý phần ruột bên trong: triệt tiêu hoàn toàn tình trạng lún sâu đau lưng, gãy thanh chịu lực, bung lò xo hoặc rách lót đáy.',
  '["Gia cố mộng gỗ sồi/tần bì, xử lý chống ẩm mốc và mối mọt triệt để", "Đan mới hệ đai thun xanh nhập khẩu kết hợp lò xo thép đàn hồi cao", "Thay lõi mút đúc lạnh D40 tỷ trọng cao kết hợp lớp gòn tơ tạo độ phồng sang trọng", "Vệ sinh dưỡng ẩm, phục hồi màu sắc cho các bộ sofa da bò thật bị sờn nhẹ"]'::jsonb,
  '[
    {"tier": "Đắp mút chống xẹp & căng lại dây đai lò xo", "range": "Từ 1.200.000đ – 3.500.000đ / bộ", "warranty": "36 tháng"},
    {"tier": "Thay mới toàn bộ ruột đệm mút đúc lạnh D40 cao cấp", "range": "Từ 2.800.000đ – 6.200.000đ / bộ", "warranty": "48 tháng"}
  ]'::jsonb,
  1200000,
  'Khảo sát kiểm tra kết cấu khung và ruột đệm hoàn toàn miễn phí',
  36,
  '1 – 3 ngày',
  '/assets/services/service-office-restoration.png',
  'sofa',
  5,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  subtitle_vi = EXCLUDED.subtitle_vi,
  summary_vi = EXCLUDED.summary_vi,
  description_vi = EXCLUDED.description_vi,
  highlights = EXCLUDED.highlights,
  pricing_tiers = EXCLUDED.pricing_tiers,
  price_from_vnd = EXCLUDED.price_from_vnd,
  price_note_vi = EXCLUDED.price_note_vi,
  warranty_months = EXCLUDED.warranty_months,
  turnaround_days = EXCLUDED.turnaround_days,
  cover_image_url = EXCLUDED.cover_image_url,
  model_3d_preset = EXCLUDED.model_3d_preset,
  display_order = EXCLUDED.display_order,
  is_active = EXCLUDED.is_active;

-- -----------------------------------------------------------------------------
-- 3. Premium Materials & PBR Texture Presets (6 Signature Collections)
-- -----------------------------------------------------------------------------
INSERT INTO public.materials (
  code, name_vi, category, origin_vi, description_vi,
  color_name_vi, color_hex, swatch_image_url,
  pbr_config, swatches_json, specs_json,
  warranty_months, price_tier, in_stock, is_featured, display_order
)
VALUES
(
  'IT-COWHIDE-COGNAC',
  'Da Bò Thật Mastrotto Nguyên Hạt',
  'cowhide_leather',
  'Nhập khẩu Ý (Vicenza, Italy)',
  'Da bò thuộc thảo mộc giữ nguyên vân hạt tự nhiên (Full-Grain / Top-Grain), dày 1.3–1.5mm, chạm vào mát dịu, thoáng khí tuyệt vời và lên nước bóng ấm sang trọng theo thời gian sử dụng.',
  'Nâu Da Bò Cognac',
  '#9E5A34',
  '/assets/materials/macro-cowhide-cognac.png',
  '{"textureType": "cowhide", "roughness": 0.44, "metalness": 0.02, "normalScale": 1.15, "clearcoat": 0.18, "clearcoatRoughness": 0.38, "sheen": 0.12, "sheenRoughness": 0.6, "grainScale": 7.0}'::jsonb,
  '[
    {"name_vi": "Nâu Da Bò Cognac", "hex": "#9E5A34", "code": "CG-01"},
    {"name_vi": "Đen Cà Phê Espresso", "hex": "#2A1E1A", "code": "ES-02"},
    {"name_vi": "Nâu Hạt Dẻ Chestnut", "hex": "#5E3423", "code": "CH-03"},
    {"name_vi": "Kem Ngà Ivory Ý", "hex": "#DFD3C3", "code": "IV-04"},
    {"name_vi": "Đỏ Rượu Vang Bordeaux", "hex": "#592227", "code": "BD-05"}
  ]'::jsonb,
  '{"thickness_mm": "1.3 – 1.5 mm", "abrasion_cycles": "100.000+ chu kỳ", "water_resistant": "Kháng thấm tự nhiên", "breathability": "Rất cao (Lỗ chân lông tự nhiên)", "pet_friendly": "Dày dặn, chịu lực cao"}'::jsonb,
  60,
  'bespoke',
  true,
  true,
  1
),
(
  'BR-COWHIDE-ESPRESSO',
  'Da Bò Thật Thuộc Mềm Semi-Aniline',
  'cowhide_leather',
  'Nhập khẩu Brazil',
  'Bề mặt da bò đực tuyển chọn có độ đàn hồi cao, phủ lớp bảo vệ Semi-Aniline mỏng giúp chống bám bẩn cà phê/trà hiệu quả mà vẫn giữ trọn cảm giác mềm mướt đặc trưng của da thuộc cao cấp.',
  'Nâu Đen Espresso',
  '#2D211C',
  '/assets/materials/macro-cowhide-cognac.png',
  '{"textureType": "cowhide", "roughness": 0.39, "metalness": 0.03, "normalScale": 0.95, "clearcoat": 0.24, "clearcoatRoughness": 0.34, "sheen": 0.1, "sheenRoughness": 0.55, "grainScale": 8.0}'::jsonb,
  '[
    {"name_vi": "Nâu Đen Espresso", "hex": "#2D211C", "code": "BR-01"},
    {"name_vi": "Đen Huyền Obsidian", "hex": "#1B1918", "code": "BR-02"},
    {"name_vi": "Xám Khói Đá Phiến", "hex": "#4B4846", "code": "BR-03"},
    {"name_vi": "Vàng Bò Caramel", "hex": "#AD6E3E", "code": "BR-04"}
  ]'::jsonb,
  '{"thickness_mm": "1.2 – 1.4 mm", "abrasion_cycles": "90.000+ chu kỳ", "water_resistant": "Chống thấm & dễ lau chùi", "breathability": "Cao", "pet_friendly": "Tốt"}'::jsonb,
  60,
  'bespoke',
  true,
  true,
  2
),
(
  'DE-NAPPA-MICROFIBER',
  'Da Nappa Microfiber Cấu Trúc Vi Sợi 3D',
  'microfiber_leather',
  'Công nghệ Đức — Nhập khẩu chính ngạch',
  'Mô phỏng 95% cấu trúc sợi collagen của da thật với bề mặt mịn mượt như da Nappa trên xe sang. Chống cào xước móng thú cưng, chống thấm nước 100%, không bong nổ dưới khí hậu nóng ẩm.',
  'Kem Sữa Đá Cẩm Thạch',
  '#E3D9CA',
  '/assets/materials/macro-nappa-microfiber.png',
  '{"textureType": "microfiber", "roughness": 0.35, "metalness": 0.02, "normalScale": 0.55, "clearcoat": 0.22, "clearcoatRoughness": 0.32, "sheen": 0.15, "sheenRoughness": 0.5, "grainScale": 12.0}'::jsonb,
  '[
    {"name_vi": "Kem Sữa Đá Cẩm Thạch", "hex": "#E3D9CA", "code": "NP-01"},
    {"name_vi": "Cam Hermes Thương Gia", "hex": "#B85B2E", "code": "NP-02"},
    {"name_vi": "Nâu Mocha Hiện Đại", "hex": "#6E5243", "code": "NP-03"},
    {"name_vi": "Đen Thể Thao Maybach", "hex": "#1F1F21", "code": "NP-04"},
    {"name_vi": "Xanh Rêu Olive", "hex": "#495344", "code": "NP-05"}
  ]'::jsonb,
  '{"thickness_mm": "1.2 – 1.3 mm", "abrasion_cycles": "150.000+ Martindale", "water_resistant": "Chống thấm 100% & kháng cháy lan", "breathability": "Khá cao (Vi sợi xuyên khí)", "pet_friendly": "Chống trầy cào vượt trội"}'::jsonb,
  48,
  'premium',
  true,
  true,
  3
),
(
  'BE-VELVET-CHARCOAL',
  'Vải Nhung Tuyết Hoàng Gia Kháng Bẩn',
  'velvet',
  'Nhập khẩu Bỉ (Belgium)',
  'Sợi nhung mật độ cao tạo hiệu ứng bắt sáng chiều sâu sang trọng ở mọi góc nhìn. Xử lý công nghệ phủ Nano trượt nước giúp giọt chất lỏng đọng tròn trên bề mặt để thấm khô dễ dàng.',
  'Xám Than Chì Charcoal',
  '#383A3F',
  '/assets/materials/macro-velvet-charcoal.png',
  '{"textureType": "velvet", "roughness": 0.72, "metalness": 0.0, "normalScale": 0.45, "clearcoat": 0.0, "clearcoatRoughness": 0.8, "sheen": 1.0, "sheenRoughness": 0.32, "grainScale": 18.0}'::jsonb,
  '[
    {"name_vi": "Xám Than Chì Charcoal", "hex": "#383A3F", "code": "VV-01"},
    {"name_vi": "Xanh Lục Bảo Emerald", "hex": "#1E463B", "code": "VV-02"},
    {"name_vi": "Xanh Navy Hoàng Gia", "hex": "#223047", "code": "VV-03"},
    {"name_vi": "Vàng Rượu Champagne", "hex": "#C2A373", "code": "VV-04"}
  ]'::jsonb,
  '{"thickness_mm": "420 gsm", "abrasion_cycles": "85.000+ Martindale", "water_resistant": "Phủ Nano trượt nước (Easy-Clean)", "breathability": "Rất thoáng & êm dịu", "pet_friendly": "Không rút sợi móng mèo"}'::jsonb,
  36,
  'premium',
  true,
  true,
  4
),
(
  'KR-LINEN-BOUCLE',
  'Vải Bố & Nỉ Dệt Thoi Bouclé Bắc Âu',
  'luxury_fabric',
  'Nhập khẩu Hàn Quốc',
  'Kết cấu sợi dệt đan xen nhiều sắc độ tự nhiên mang đậm hơi thở Minimalist & Japandi. Bề mặt thoáng mát quanh năm, không xù lông, cực kỳ tôn dáng cho các mẫu sofa băng và ghế thư giãn hiện đại.',
  'Be Cát Tự Nhiên Oat',
  '#CFC4B4',
  '/assets/materials/macro-woven-linen.png',
  '{"textureType": "woven", "roughness": 0.86, "metalness": 0.0, "normalScale": 1.35, "clearcoat": 0.0, "clearcoatRoughness": 1.0, "sheen": 0.38, "sheenRoughness": 0.75, "grainScale": 16.0}'::jsonb,
  '[
    {"name_vi": "Be Cát Tự Nhiên Oat", "hex": "#CFC4B4", "code": "LN-01"},
    {"name_vi": "Xám Đá Cuội Pebble", "hex": "#8B8680", "code": "LN-02"},
    {"name_vi": "Nâu Đất Nung Taupe", "hex": "#7D6A5B", "code": "LN-03"},
    {"name_vi": "Trắng Kem Muối Biển", "hex": "#EAE4DA", "code": "LN-04"}
  ]'::jsonb,
  '{"thickness_mm": "460 gsm", "abrasion_cycles": "70.000+ Martindale", "water_resistant": "Kháng bụi & hạn chế thấm nhanh", "breathability": "Thoáng mát tối đa", "pet_friendly": "Bền sợi dệt thoi"}'::jsonb,
  36,
  'standard',
  true,
  true,
  5
)
ON CONFLICT (code) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  category = EXCLUDED.category,
  origin_vi = EXCLUDED.origin_vi,
  description_vi = EXCLUDED.description_vi,
  color_name_vi = EXCLUDED.color_name_vi,
  color_hex = EXCLUDED.color_hex,
  swatch_image_url = EXCLUDED.swatch_image_url,
  pbr_config = EXCLUDED.pbr_config,
  swatches_json = EXCLUDED.swatches_json,
  specs_json = EXCLUDED.specs_json,
  warranty_months = EXCLUDED.warranty_months,
  price_tier = EXCLUDED.price_tier,
  in_stock = EXCLUDED.in_stock,
  is_featured = EXCLUDED.is_featured,
  display_order = EXCLUDED.display_order;

-- -----------------------------------------------------------------------------
-- 4. Completed Portfolio & Before/After Showcase Projects
-- -----------------------------------------------------------------------------
INSERT INTO public.portfolio_projects (
  slug, title_vi, client_area_vi,
  service_category_id, material_id, style,
  summary_vi, craftsman_notes_vi, restoration_work,
  before_image_url, after_image_url, duration_days,
  is_before_after_featured, is_featured, enable_3d_preview, model_3d_config,
  completed_at, display_order, is_published
)
VALUES
(
  'phuc-hoi-sofa-goc-l-da-bo-y-chanh-nghia',
  'Phục Hồi Sofa Góc Chữ L Da Bò Ý Nguyên Tấm',
  'Biệt thự KDC Chánh Nghĩa, TP. Thủ Dầu Một',
  (SELECT id FROM public.service_categories WHERE slug = 'boc-ghe-sofa-cao-cap' LIMIT 1),
  (SELECT id FROM public.materials WHERE code = 'IT-COWHIDE-COGNAC' LIMIT 1),
  'modern_minimalist',
  'Bộ sofa góc 3m2 khung gỗ sồi nhập khẩu sau 8 năm bị nổ lớp da công nghiệp cũ và lún đệm góc chữ L. Được Mr. Thuận thay mới mút D40 và bọc toàn phần da bò Ý tông Nâu Cognac ấm áp.',
  'Khung gỗ sồi bên trong của gia chủ còn cực kỳ chắc chắn. Xưởng đã đan lại hệ dây đai đàn hồi kép, thay toàn bộ lõi đệm ngồi bằng mút đúc lạnh D40 phủ gòn tơ 3cm và đi đường chỉ đôi nổi gân bằng chỉ dù Ý cùng tông.',
  '["Tháo bỏ lớp da cũ bong tróc & vệ sinh khử khuẩn khung sườn gỗ sồi", "Đan mới đai thun chịu lực & nâng cấp lõi mút đúc lạnh D40 chống xẹp lún", "Cắt may da bò thật Mastrotto Ý màu Cognac với đường diễu chỉ đôi sắc nét"]'::jsonb,
  '/assets/before-after/sofa-before.png',
  '/assets/before-after/sofa-after.png',
  4,
  true,
  true,
  true,
  '{"preset": "sofa", "defaultMaterialCode": "IT-COWHIDE-COGNAC", "defaultColorHex": "#9E5A34"}'::jsonb,
  '2026-10-18',
  1,
  true
),
(
  'boc-moi-ghe-chu-tich-go-oc-cho-vsip-1',
  'Chế Tác Lại Ghế Chủ Tịch Ốp Gỗ Óc Chó Da Espresso',
  'Văn phòng Tổng Giám Đốc — KCN VSIP 1, TP. Thuận An',
  (SELECT id FROM public.service_categories WHERE slug = 'boc-ghe-giam-doc' LIMIT 1),
  (SELECT id FROM public.materials WHERE code = 'BR-COWHIDE-ESPRESSO' LIMIT 1),
  'luxury_executive',
  'Chiếc ghế chủ tịch kỷ niệm bị rách phần tựa lưng và tay vịn da. Được phục hồi form đệm công thái học đa tầng, đánh bóng lại tay gỗ và bọc mới da bò Semi-Aniline màu Nâu Đen Espresso uy quyền.',
  'Ghế lãnh đạo cần độ căng vừa đủ để tôn phom bề thế nhưng mặt ngồi vẫn phải mềm ôm lưng. Xưởng xử lý làm mới phần ốp gỗ tay vịn và nhận – giao ghế trọn gói trong hai ngày cuối tuần.',
  '["Tạo lại múi đệm tựa đầu và đệm đỡ thắt lưng chống mỏi", "Bọc mới 100% da bò Semi-Aniline Brazil màu Nâu Đen Espresso", "Bảo dưỡng mâm ngả, thay ty hơi chịu tải 150kg và đánh bóng ốp gỗ"]'::jsonb,
  '/assets/before-after/chair-before.png',
  '/assets/before-after/chair-after.png',
  2,
  true,
  true,
  true,
  '{"preset": "executive_chair", "defaultMaterialCode": "BR-COWHIDE-ESPRESSO", "defaultColorHex": "#2D211C"}'::jsonb,
  '2026-11-04',
  2,
  true
),
(
  'boc-noi-that-da-nappa-suv-7-cho-di-an',
  'Nâng Cấp Khoang Ghế Da Nappa Khâu Quả Trám SUV 7 Chỗ',
  'Khu đô thị Đông Hòa, TP. Dĩ An',
  (SELECT id FROM public.service_categories WHERE slug = 'boc-da-ghe-xe-hoi' LIMIT 1),
  (SELECT id FROM public.materials WHERE code = 'DE-NAPPA-MICROFIBER' LIMIT 1),
  'automotive_bespoke',
  'Biến hóa toàn bộ khoang nội thất nỉ/giả da sờn cũ thành không gian thương gia với da Nappa Microfiber màu Kem Sữa phối viền chỉ tinh tế, đục lỗ CNC thoáng lưng.',
  'Từng đường may khu vực túi khí hông ghế được căn chỉnh chỉ tiêu chuẩn an toàn, phần má ghế hai bên được đắp mút định hình giúp ôm sát cơ thể khi vào cua.',
  '["Đắp phục hồi hai bên má ghế tài xế bị xẹp sau nhiều năm lên xuống", "May chần quả trám CNC phần lưng tựa & đục lỗ thoáng khí mặt ngồi", "Bọc đồng bộ 3 hàng ghế, bệ tỳ tay trung tâm và tapi cửa"]'::jsonb,
  '/assets/before-after/carseat-before.png',
  '/assets/before-after/carseat-after.png',
  2,
  true,
  true,
  true,
  '{"preset": "car_seat", "defaultMaterialCode": "DE-NAPPA-MICROFIBER", "defaultColorHex": "#E3D9CA"}'::jsonb,
  '2026-11-19',
  3,
  true
),
(
  'boc-sofa-tan-co-dien-nhung-charcoal-thu-dau-mot',
  'Bọc Sofa Chesterfield Rút Khuy Thủ Công Nhung Tuyết Bỉ',
  'Phường Phú Cường, TP. Thủ Dầu Một',
  (SELECT id FROM public.service_categories WHERE slug = 'boc-ghe-sofa-cao-cap' LIMIT 1),
  (SELECT id FROM public.materials WHERE code = 'BE-VELVET-CHARCOAL' LIMIT 1),
  'neoclassical',
  'Bộ sofa Chesterfield rút múi quả trám cổ điển được tái sinh bằng vải nhung tuyết Bỉ màu Xám Than Chì phối đinh tán đồng xước thủ công.',
  'Kỹ thuật rút khuy sâu trên vải nhung đòi hỏi chia tỷ lệ múi đều tăm tắp đến từng milimet để các nếp gấp đổ bóng cân xứng dưới ánh đèn chùm phòng khách.',
  '["Cân chỉnh 68 nút rút khuy bọc nhung đồng bộ toàn phần lưng và tay cuộn", "Viền đinh tán đồng cổ điển đều tay dọc mặt trước tay vịn", "Phủ Nano trượt nước bảo vệ bề mặt nhung tuyết"]'::jsonb,
  '/assets/before-after/sofa-before.png',
  '/assets/services/service-sofa-luxury.png',
  5,
  false,
  true,
  true,
  '{"preset": "sofa", "defaultMaterialCode": "BE-VELVET-CHARCOAL", "defaultColorHex": "#383A3F"}'::jsonb,
  '2026-11-26',
  4,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  title_vi = EXCLUDED.title_vi,
  client_area_vi = EXCLUDED.client_area_vi,
  service_category_id = EXCLUDED.service_category_id,
  material_id = EXCLUDED.material_id,
  style = EXCLUDED.style,
  summary_vi = EXCLUDED.summary_vi,
  craftsman_notes_vi = EXCLUDED.craftsman_notes_vi,
  restoration_work = EXCLUDED.restoration_work,
  before_image_url = EXCLUDED.before_image_url,
  after_image_url = EXCLUDED.after_image_url,
  duration_days = EXCLUDED.duration_days,
  is_before_after_featured = EXCLUDED.is_before_after_featured,
  is_featured = EXCLUDED.is_featured,
  enable_3d_preview = EXCLUDED.enable_3d_preview,
  model_3d_config = EXCLUDED.model_3d_config,
  completed_at = EXCLUDED.completed_at,
  display_order = EXCLUDED.display_order,
  is_published = EXCLUDED.is_published;
