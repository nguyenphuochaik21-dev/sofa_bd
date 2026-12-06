import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageCircle,
  PhoneCall,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { publicApi } from '../../services/apiClient';
import type {
  CustomizerSelection,
  MaterialItem,
  QuoteCreatedResult,
  ServiceCategory,
  SiteSettings,
} from '../../types/domain';
import { buildTelHref, buildZaloHref } from '../../utils/format';
import { compressImageForUpload } from '../../utils/imageCompressor';

interface QuoteBookingSectionProps {
  settings: SiteSettings;
  services: ServiceCategory[];
  materials: MaterialItem[];
  preselectedServiceId: string;
  customizerSelection: CustomizerSelection | null;
  onClearCustomizerSelection: () => void;
}

const QUICK_AREAS = [
  'TP. Thủ Dầu Một',
  'TP. Thuận An',
  'TP. Dĩ An',
  'TP. Tân Uyên',
  'TP. Bến Cát',
  'TP. Hồ Chí Minh',
];

export function QuoteBookingSection({
  settings,
  services,
  materials,
  preselectedServiceId,
  customizerSelection,
  onClearCustomizerSelection,
}: QuoteBookingSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressArea, setAddressArea] = useState('');
  const [serviceId, setServiceId] = useState(preselectedServiceId || '');
  const [materialId, setMaterialId] = useState(customizerSelection?.materialId || '');
  const [notes, setNotes] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [compressingPhotos, setCompressingPhotos] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdResult, setCreatedResult] = useState<QuoteCreatedResult | null>(null);

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
    }
  }, [preselectedServiceId]);

  useEffect(() => {
    if (customizerSelection?.materialId) {
      setMaterialId(customizerSelection.materialId);
    }
  }, [customizerSelection]);

  useEffect(() => {
    const urls = photos.map((file) => URL.createObjectURL(file));
    setPhotoPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [photos]);

  const handleAddFiles = async (incoming: FileList | null) => {
    if (!incoming) return;
    const candidates: File[] = [];
    for (const file of Array.from(incoming)) {
      if (
        ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
        file.size <= 15 * 1024 * 1024
      ) {
        candidates.push(file);
      }
    }
    if (candidates.length === 0) return;

    setCompressingPhotos(true);
    try {
      const optimized = await Promise.all(
        candidates.slice(0, 5).map((f) => compressImageForUpload(f))
      );
      setPhotos((prev) => [...prev, ...optimized].slice(0, 5));
    } finally {
      setCompressingPhotos(false);
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Vui lòng nhập họ tên của bạn (tối thiểu 2 ký tự).';
    }
    if (!/^[0-9+.\-\s]{8,20}$/.test(phone.trim())) {
      nextErrors.phone = 'Vui lòng nhập số điện thoại hợp lệ (8–15 chữ số) để Mr. Thuận liên hệ.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('customer_name', customerName.trim());
      fd.append('phone', phone.trim());
      fd.append('zalo_phone', phone.trim());
      fd.append('address_area', addressArea.trim());
      if (websiteHoneypot) {
        fd.append('website_url', websiteHoneypot);
      }
      if (serviceId) {
        fd.append('service_category_id', serviceId);
        const foundSvc = services.find((s) => s.id === serviceId);
        if (foundSvc) fd.append('service_type_label', foundSvc.title_vi);
      }
      if (materialId) {
        fd.append('preferred_material_id', materialId);
      }
      if (customizerSelection) {
        fd.append('preferred_color_hex', customizerSelection.colorHex);
        fd.append('customizer_snapshot', JSON.stringify(customizerSelection));
        fd.append('source', '3d_customizer');
      } else {
        fd.append('source', 'website_form');
      }
      fd.append('customer_notes', notes.trim());
      for (const file of photos) {
        fd.append('photos', file);
      }

      const result = await publicApi.submitQuote(fd);
      setCreatedResult(result);
      setPhotos([]);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gửi yêu cầu chưa thành công. Vui lòng thử lại hoặc nhắn Zalo 0985.648.122.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hl1 = settings.hotlines[0] ?? { number: '0985648122', display: '0985.648.122' };
  const hl2 = settings.hotlines[1] ?? { number: '0974173066', display: '0974.173.066' };

  return (
    <section id="bao-gia" className="bg-atelier-linen py-14 text-atelier-espressoInk sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Consultation Column — Concise & Direct (5 cols) */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-semibold text-[#8A4B29]">
              Báo giá nhanh trực tiếp từ xưởng Mr. Thuận
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl">
              Gửi ảnh ghế hoặc đặt lịch mang mẫu tận nhà miễn phí
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5A4D44]">
              Chỉ cần để lại SĐT và 1–3 tấm ảnh ghế hiện tại, Mr. Thuận phản hồi khoảng giá minh
              bạch trong 10–15 phút.
            </p>

            <div className="mt-6 space-y-3 rounded-2xl bg-[#FAF6EF] p-5 atelier-panel-light">
              <p className="text-xs font-semibold text-[#8A4B29]">
                Cần tư vấn ngay lập tức (07:30 – 21:00 mỗi ngày):
              </p>

              <div className="flex flex-col gap-2.5 rounded-xl bg-[#EFE8DC] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="block text-xs text-[#5A4D44]">Mr. Thuận (Khảo sát &amp; Báo giá)</span>
                  <strong className="text-base tabular-nums text-atelier-espressoInk">{hl1.display}</strong>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <a
                    href={buildTelHref(hl1.number)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-atelier-bg px-3.5 py-2 text-xs font-semibold text-atelier-ivory"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" />
                    <span>Gọi</span>
                  </a>
                  <a
                    href={buildZaloHref(hl1.number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-atelier-leather px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Zalo</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 rounded-xl bg-[#EFE8DC] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="block text-xs text-[#5A4D44]">Xưởng Điều Phối &amp; Bảo Hành</span>
                  <strong className="text-base tabular-nums text-atelier-espressoInk">{hl2.display}</strong>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <a
                    href={buildTelHref(hl2.number)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-atelier-bg px-3.5 py-2 text-xs font-semibold text-atelier-ivory"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" />
                    <span>Gọi</span>
                  </a>
                  <a
                    href={buildZaloHref(hl2.number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-atelier-leather px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Zalo</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Streamlined Form / Receipt Card (7 cols) */}
          <div className="lg:col-span-7">
            {createdResult ? (
              <div className="rounded-2xl bg-[#FAF6EF] p-7 sm:p-8 shadow-linenCard stitched-border-dark">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700/15 text-emerald-800">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-3xl font-semibold text-atelier-espressoInk">
                  Đã tiếp nhận yêu cầu khảo sát &amp; báo giá
                </h3>
                <p className="mt-2 text-sm text-[#5A4D44]">
                  Cảm ơn <strong>{createdResult.customer_name}</strong>. Hồ sơ của bạn có mã phiếu:
                </p>

                <div className="mt-3 inline-block rounded-xl bg-atelier-bg px-5 py-2.5 font-mono text-lg font-bold text-atelier-brass">
                  {createdResult.lead_code}
                </div>

                <p className="mt-3 text-sm text-[#5A4D44]">
                  Mr. Thuận sẽ liên hệ qua số <strong>{createdResult.phone}</strong> trong ít phút tới.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={buildZaloHref(hl1.number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-atelier-leather px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Mở Zalo Mr. Thuận ({hl1.display})</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatedResult(null);
                      setNotes('');
                    }}
                    className="min-h-[46px] rounded-xl border border-[#1C1512]/20 px-5 py-2.5 text-sm font-medium text-atelier-espressoInk"
                  >
                    Gửi thêm yêu cầu khác
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl bg-[#FAF6EF] p-5 sm:p-7 shadow-linenCard stitched-border-dark"
              >
                {/* Hidden Anti-Bot Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="quote-website-hp">Website</label>
                  <input
                    id="quote-website-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>

                {/* Pre-filled 3D / Swatch Configuration Banner */}
                {customizerSelection && (
                  <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-atelier-bg p-3.5 text-atelier-ivory">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-7 w-7 shrink-0 rounded-full border-2 border-atelier-brass"
                        style={{ backgroundColor: customizerSelection.colorHex }}
                      />
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-atelier-brass">
                          Đang đính kèm cấu hình chất liệu đã chọn:
                        </p>
                        <p className="truncate text-atelier-ivory">
                          {customizerSelection.presetLabelVi} — {customizerSelection.materialNameVi} (
                          {customizerSelection.colorNameVi})
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClearCustomizerSelection}
                      aria-label="Bỏ đính kèm cấu hình 3D"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-atelier-surface text-atelier-muted hover:text-atelier-ivory"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-customer-name"
                      className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                    >
                      Họ và tên quý khách <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) setErrors((prev) => ({ ...prev, customerName: '' }));
                      }}
                      placeholder="Ví dụ: Anh Minh / Chị Thảo"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                    />
                    {errors.customerName && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                    >
                      Số điện thoại / Zalo <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                      placeholder="Ví dụ: 0909 123 456"
                      className="mt-1 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Compact Area Quick-Select */}
                <div className="mt-4">
                  <label
                    htmlFor="quote-address"
                    className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                  >
                    Khu vực xem mẫu tận nơi
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {QUICK_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setAddressArea(area)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          addressArea === area
                            ? 'bg-atelier-bg text-atelier-brass'
                            : 'bg-[#EFE8DC] text-[#5A4D44] hover:bg-[#E4DAC9]'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                  <input
                    id="quote-address"
                    type="text"
                    value={addressArea}
                    onChange={(e) => setAddressArea(e.target.value)}
                    placeholder="Nhập phường, khu dân cư hoặc địa chỉ..."
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                    >
                      Loại ghế cần bọc
                    </label>
                    <select
                      id="quote-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="atelier-select-light mt-1 min-h-[44px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk"
                    >
                      <option value="">-- Chọn loại ghế --</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title_vi}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-material"
                      className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                    >
                      Chất liệu quan tâm
                    </label>
                    <select
                      id="quote-material"
                      value={materialId}
                      onChange={(e) => setMaterialId(e.target.value)}
                      className="atelier-select-light mt-1 min-h-[44px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk"
                    >
                      <option value="">-- Mang đủ mẫu đến tư vấn --</option>
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name_vi}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Fast Auto-Compressing Multi-Photo Dropzone */}
                <div className="mt-4">
                  <span className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk">
                    Đính kèm ảnh ghế hiện tại (tùy chọn — tối đa 5 ảnh)
                  </span>
                  <label
                    htmlFor="quote-photos-input"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      void handleAddFiles(e.dataTransfer.files);
                    }}
                    className="mt-1.5 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#9E5A34]/45 bg-[#F5EFE4] px-4 py-4 text-left hover:border-[#9E5A34] transition-colors"
                  >
                    {compressingPhotos ? (
                      <Loader2 className="h-6 w-6 shrink-0 animate-spin text-[#9E5A34]" />
                    ) : (
                      <Camera className="h-6 w-6 shrink-0 text-[#9E5A34]" aria-hidden="true" />
                    )}
                    <div>
                      <span className="block text-sm font-medium text-atelier-espressoInk">
                        {compressingPhotos
                          ? 'Đang tối ưu dung lượng ảnh để gửi nhanh...'
                          : 'Chạm chụp / chọn ảnh ghế (tự động nén nhẹ gửi nhanh)'}
                      </span>
                      <span className="block text-xs text-[#5A4D44]">
                        Ảnh lưu riêng tư bảo mật, chỉ phục vụ kỹ thuật viên báo giá
                      </span>
                    </div>
                    <input
                      id="quote-photos-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => void handleAddFiles(e.target.files)}
                      className="sr-only"
                    />
                  </label>

                  {photoPreviews.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {photoPreviews.map((url, idx) => (
                        <div
                          key={url}
                          className="relative h-18 w-22 overflow-hidden rounded-lg border border-[#1C1512]/20 bg-white"
                        >
                          <img
                            src={url}
                            alt={`Ảnh ghế đính kèm ${idx + 1}`}
                            className="h-16 w-20 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) => prev.filter((_, fileIdx) => fileIdx !== idx))
                            }
                            aria-label={`Xóa ảnh ${idx + 1}`}
                            className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 5 && (
                        <label
                          htmlFor="quote-photos-input"
                          className="flex h-16 w-20 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#1C1512]/30 bg-white text-[11px] text-[#5A4D44]"
                        >
                          <ImagePlus className="h-4 w-4" />
                          <span className="mt-0.5">Thêm ảnh</span>
                        </label>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="quote-notes"
                    className="block text-xs sm:text-sm font-semibold text-atelier-espressoInk"
                  >
                    Ghi chú thêm (tùy chọn)
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ví dụ: Sofa chữ L 2m8 bong mặt ngồi, hẹn xem mẫu chiều Thứ 7..."
                    className="mt-1 w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                  />
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl bg-red-900/10 border border-red-800/30 px-4 py-2.5 text-xs sm:text-sm font-medium text-red-800"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || compressingPhotos}
                  className="mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-bg px-6 py-3 text-sm sm:text-base font-semibold text-atelier-brass hover:bg-[#221A16] disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>Đang gửi yêu cầu đến Mr. Thuận...</span>
                    </>
                  ) : (
                    <span>Gửi yêu cầu báo giá &amp; Đặt lịch xem mẫu miễn phí</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
