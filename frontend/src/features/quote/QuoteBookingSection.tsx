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
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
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

  const handleAddFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      if (['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 8 * 1024 * 1024) {
        valid.push(file);
      }
    }
    setPhotos((prev) => [...prev, ...valid].slice(0, 5));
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
    <section id="bao-gia" className="bg-atelier-linen py-16 text-atelier-espressoInk sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Consultation Promise (5 cols) */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#8A4B29]">
              Báo giá trực tiếp từ xưởng Mr. Thuận
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl lg:text-5xl">
              Gửi ảnh bộ ghế hiện tại hoặc đặt lịch mang quyển mẫu tận nhà
            </h2>
            <p className="mt-4 text-base text-[#5A4D44]">
              Chỉ cần 1–3 tấm ảnh chụp tổng thể và vết bong rách của ghế, Mr. Thuận sẽ tính toán
              định mức da/vải sát thực tế và phản hồi khoảng giá minh bạch trong vòng 10–15 phút.
            </p>

            <div className="mt-8 space-y-4 rounded-2xl bg-[#FAF6EF] p-5 sm:p-6 atelier-panel-light">
              <p className="font-display text-2xl font-semibold text-atelier-espressoInk">
                Liên hệ trực tiếp không cần chờ đợi
              </p>
              <p className="text-sm text-[#5A4D44]">
                Cả hai đầu số đều có Zalo hoạt động xuyên suốt từ 07:30 đến 21:00 mỗi ngày:
              </p>
              <div className="space-y-2.5">
                <div className="flex flex-col gap-2.5 rounded-xl bg-[#EFE8DC] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-xs text-[#5A4D44]">Mr. Thuận (Khảo sát &amp; Báo giá)</span>
                    <strong className="text-base tabular-nums text-atelier-espressoInk">{hl1.display}</strong>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:flex">
                    <a
                      href={buildTelHref(hl1.number)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-atelier-bg px-3.5 py-2 text-xs font-semibold text-atelier-ivory hover:bg-atelier-surface transition-colors"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" />
                      <span>Gọi ngay</span>
                    </a>
                    <a
                      href={buildZaloHref(hl1.number)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-atelier-leather px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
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
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-atelier-bg px-3.5 py-2 text-xs font-semibold text-atelier-ivory hover:bg-atelier-surface transition-colors"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" />
                      <span>Gọi ngay</span>
                    </a>
                    <a
                      href={buildZaloHref(hl2.number)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-atelier-leather px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Zalo</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form / Receipt Card (7 cols) */}
          <div className="lg:col-span-7">
            {createdResult ? (
              <div className="rounded-2xl bg-[#FAF6EF] p-8 shadow-linenCard stitched-border-dark">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700/15 text-emerald-800">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-3xl font-semibold text-atelier-espressoInk">
                  Đã tiếp nhận yêu cầu khảo sát &amp; báo giá
                </h3>
                <p className="mt-2 text-sm text-[#5A4D44]">
                  Cảm ơn <strong>{createdResult.customer_name}</strong>. Hồ sơ của bạn đã được chuyển
                  trực tiếp đến Mr. Thuận với mã phiếu:
                </p>

                <div className="mt-4 inline-block rounded-xl bg-atelier-bg px-5 py-3 font-mono text-lg font-bold text-atelier-brass">
                  {createdResult.lead_code}
                </div>

                <p className="mt-4 text-sm text-[#5A4D44]">
                  Mr. Thuận sẽ liên hệ qua số <strong>{createdResult.phone}</strong> trong ít phút
                  tới. Nếu cần trao đổi ngay lập tức, bạn có thể mở Zalo bên dưới:
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={buildZaloHref(hl1.number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#9E5A34] px-5 py-2.5 text-sm font-semibold text-white"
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
                className="rounded-2xl bg-[#FAF6EF] p-6 sm:p-8 shadow-linenCard stitched-border-dark"
              >
                {/* Pre-filled 3D / Swatch Configuration Banner */}
                {customizerSelection && (
                  <div className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-atelier-bg p-4 text-atelier-ivory">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-8 w-8 shrink-0 rounded-full border-2 border-atelier-brass"
                        style={{ backgroundColor: customizerSelection.colorHex }}
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-atelier-brass">
                          Đang đính kèm cấu hình chất liệu đã chọn:
                        </p>
                        <p className="text-atelier-ivory">
                          {customizerSelection.presetLabelVi} — {customizerSelection.materialNameVi} (
                          {customizerSelection.colorNameVi})
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClearCustomizerSelection}
                      aria-label="Bỏ đính kèm cấu hình 3D"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-atelier-surface text-atelier-muted hover:text-atelier-ivory"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-customer-name"
                      className="block text-sm font-semibold text-atelier-espressoInk"
                    >
                      Họ và tên quý khách <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ví dụ: Anh Minh / Chị Thảo"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-4 py-2.5 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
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
                      className="block text-sm font-semibold text-atelier-espressoInk"
                    >
                      Số điện thoại / Zalo <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ví dụ: 0909 123 456"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-4 py-2.5 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Area Quick-Select & Input */}
                <div className="mt-5">
                  <label
                    htmlFor="quote-address"
                    className="block text-sm font-semibold text-atelier-espressoInk"
                  >
                    Khu vực xem mẫu tận nơi (Bình Dương &amp; lân cận)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setAddressArea(area)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
                    placeholder="Nhập phường/khu dân cư hoặc địa chỉ cụ thể..."
                    className="mt-2 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-4 py-2.5 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-sm font-semibold text-atelier-espressoInk"
                    >
                      Hạng mục ghế cần bọc / phục hồi
                    </label>
                    <select
                      id="quote-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="atelier-select-light mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2.5 text-sm text-atelier-espressoInk"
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
                      className="block text-sm font-semibold text-atelier-espressoInk"
                    >
                      Chất liệu quan tâm
                    </label>
                    <select
                      id="quote-material"
                      value={materialId}
                      onChange={(e) => setMaterialId(e.target.value)}
                      className="atelier-select-light mt-1.5 min-h-[46px] w-full rounded-xl border border-[#1C1512]/20 bg-white px-3.5 py-2.5 text-sm text-atelier-espressoInk"
                    >
                      <option value="">-- Nhờ Mr. Thuận mang đủ mẫu tư vấn --</option>
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name_vi} ({m.origin_vi})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Multi-Photo Chair Upload Dropzone */}
                <div className="mt-5">
                  <span className="block text-sm font-semibold text-atelier-espressoInk">
                    Ảnh hiện trạng ghế (tùy chọn — tối đa 5 ảnh JPG/PNG/WebP)
                  </span>
                  <label
                    htmlFor="quote-photos-input"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleAddFiles(e.dataTransfer.files);
                    }}
                    className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#9E5A34]/45 bg-[#F5EFE4] px-4 py-5 text-center hover:border-[#9E5A34] transition-colors"
                  >
                    <Camera className="h-6 w-6 text-[#9E5A34]" aria-hidden="true" />
                    <span className="mt-1.5 text-sm font-medium text-atelier-espressoInk">
                      Chạm để chụp/chọn ảnh ghế hoặc kéo thả ảnh vào đây
                    </span>
                    <span className="mt-0.5 text-xs text-[#5A4D44]">
                      Ảnh được lưu bảo mật riêng tư chỉ phục vụ kỹ thuật viên báo giá
                    </span>
                    <input
                      id="quote-photos-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => handleAddFiles(e.target.files)}
                      className="sr-only"
                    />
                  </label>

                  {photoPreviews.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {photoPreviews.map((url, idx) => (
                        <div
                          key={url}
                          className="relative h-20 w-24 overflow-hidden rounded-lg border border-[#1C1512]/20 bg-white"
                        >
                          <img
                            src={url}
                            alt={`Ảnh ghế đính kèm ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) => prev.filter((_, fileIdx) => fileIdx !== idx))
                            }
                            aria-label={`Xóa ảnh ${idx + 1}`}
                            className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 5 && (
                        <label
                          htmlFor="quote-photos-input"
                          className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#1C1512]/30 bg-white text-xs text-[#5A4D44]"
                        >
                          <ImagePlus className="h-4 w-4" />
                          <span className="mt-1">Thêm ảnh</span>
                        </label>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="quote-notes"
                    className="block text-sm font-semibold text-atelier-espressoInk"
                  >
                    Ghi chú tình trạng ghế hoặc khung giờ tiện xem mẫu
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ví dụ: Sofa chữ L dài khoảng 2m8 bị bong lớp da mặt ngồi, muốn xem mẫu da bò màu nâu sáng vào chiều Thứ Bảy..."
                    className="mt-1.5 w-full rounded-xl border border-[#1C1512]/20 bg-white px-4 py-2.5 text-sm text-atelier-espressoInk placeholder:text-[#8C7E73]"
                  />
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-900/10 border border-red-800/30 px-4 py-3 text-sm font-medium text-red-800"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-bg px-6 py-3.5 text-base font-semibold text-atelier-brass hover:bg-[#221A16] disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>Đang gửi hồ sơ đến xưởng Mr. Thuận...</span>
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
