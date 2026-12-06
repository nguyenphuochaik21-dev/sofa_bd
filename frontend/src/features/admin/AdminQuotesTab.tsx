import {
  Box,
  ExternalLink,
  Loader2,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/apiClient';
import type { AdminQuoteItem, QuoteStatus } from '../../types/domain';
import {
  QUOTE_STATUS_META,
  buildTelHref,
  buildZaloHref,
  formatVnd,
} from '../../utils/format';

interface AdminQuotesTabProps {
  initialSelectedQuote?: AdminQuoteItem | null;
  onChanged: () => void;
}

const STATUS_OPTIONS: Array<QuoteStatus | 'all'> = [
  'all',
  'new',
  'contacted',
  'quoted',
  'in_progress',
  'completed',
  'cancelled',
];

export function AdminQuotesTab({ initialSelectedQuote, onChanged }: AdminQuotesTabProps) {
  const [quotes, setQuotes] = useState<AdminQuoteItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminQuoteItem | null>(initialSelectedQuote ?? null);

  // Editable fields for selected quote
  const [editStatus, setEditStatus] = useState<QuoteStatus>('new');
  const [editEstimate, setEditEstimate] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchQuotes = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminApi.listQuotes({ status: statusFilter, search });
      setQuotes(list);
      if (selected) {
        const refreshed = list.find((item) => item.id === selected.id);
        if (refreshed) setSelected(refreshed);
      } else if (list[0]) {
        setSelected(list[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void fetchQuotes();
  }, [fetchQuotes]);

  useEffect(() => {
    if (initialSelectedQuote) {
      setSelected(initialSelectedQuote);
    }
  }, [initialSelectedQuote]);

  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status);
      setEditEstimate(
        selected.estimated_quote_vnd !== null && selected.estimated_quote_vnd !== undefined
          ? String(selected.estimated_quote_vnd)
          : ''
      );
      setEditNotes(selected.admin_notes ?? '');
      setFeedback('');
    }
    // Reset form & feedback only when switching to a different quote ID
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback('');
    try {
      const updated = await adminApi.updateQuote(selected.id, {
        status: editStatus,
        estimated_quote_vnd: editEstimate.trim() ? Number(editEstimate.replace(/[^0-9]/g, '')) : null,
        admin_notes: editNotes,
      });
      setSelected(updated);
      setQuotes((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      setFeedback('Đã lưu cập nhật hồ sơ báo giá.');
      onChanged();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Không thể cập nhật hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuote = async (id: string) => {
    if (!window.confirm('Xác nhận xóa vĩnh viễn phiếu báo giá này và ảnh đính kèm?')) return;
    await adminApi.deleteQuote(id);
    setSelected(null);
    await fetchQuotes();
    onChanged();
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-atelier-surface p-4 stitched-border lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-atelier-brass text-atelier-bg font-semibold'
                    : 'bg-atelier-bg text-atelier-muted hover:text-atelier-ivory'
                }`}
              >
                {st === 'all' ? 'Tất cả' : QUOTE_STATUS_META[st].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-atelier-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, SĐT, mã BG-..."
              className="min-h-[40px] w-full rounded-xl border brass-hairline bg-atelier-bg pl-9 pr-3 py-1.5 text-xs text-atelier-ivory"
            />
          </div>
          <button
            type="button"
            onClick={() => void fetchQuotes()}
            aria-label="Làm mới danh sách báo giá"
            className="flex h-10 w-10 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory hover:border-atelier-brass"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Master-Detail Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Quote Leads List (5 cols) */}
        <div className="space-y-2.5 lg:col-span-5 max-h-[72vh] overflow-y-auto pr-1">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-atelier-surface p-10 text-atelier-muted stitched-border">
              <Loader2 className="h-5 w-5 animate-spin text-atelier-brass mr-2" />
              <span className="text-xs">Đang tải danh sách khách hàng...</span>
            </div>
          ) : quotes.length === 0 ? (
            <div className="rounded-2xl bg-atelier-surface p-8 text-center text-xs text-atelier-muted stitched-border">
              Không có hồ sơ báo giá nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            quotes.map((item) => {
              const isSel = selected?.id === item.id;
              const badge = QUOTE_STATUS_META[item.status];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full rounded-2xl p-4 text-left transition-colors ${
                    isSel
                      ? 'bg-atelier-elevated border-2 border-atelier-brass'
                      : 'bg-atelier-surface border brass-hairline hover:border-atelier-brass/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-atelier-brass">
                      {item.lead_code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.badgeClass}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-atelier-ivory">
                    {item.customer_name} — {item.phone}
                  </p>
                  <p className="mt-0.5 text-xs text-atelier-muted">
                    {item.address_area || 'Chưa ghi khu vực'} •{' '}
                    {new Date(item.created_at).toLocaleDateString('vi-VN')}
                  </p>
                  {item.estimated_quote_vnd ? (
                    <p className="mt-1.5 text-xs font-semibold text-emerald-300">
                      Báo giá: {formatVnd(item.estimated_quote_vnd)}
                    </p>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Selected Quote Inspector & Status Form (7 cols) */}
        <div className="lg:col-span-7">
          {selected ? (
            <form
              onSubmit={handleSaveQuote}
              className="rounded-2xl bg-atelier-surface p-6 stitched-border space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b brass-hairline pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-atelier-brass">
                    {selected.lead_code} • Nguồn:{' '}
                    {selected.source === '3d_customizer' ? 'Phòng thử 3D' : 'Biểu mẫu Website'}
                  </span>
                  <h3 className="mt-1 font-display text-3xl font-semibold text-atelier-ivory">
                    {selected.customer_name}
                  </h3>
                  <p className="text-xs text-atelier-muted">
                    Khu vực: {selected.address_area || 'Chưa cung cấp'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildTelHref(selected.phone)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-atelier-brass px-3.5 py-2 text-xs font-semibold text-atelier-bg"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Gọi {selected.phone}</span>
                  </a>
                  <a
                    href={buildZaloHref(selected.zalo_phone || selected.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-atelier-leather bg-atelier-leather/25 px-3.5 py-2 text-xs font-semibold text-atelier-ivory"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Mở Zalo khách</span>
                  </a>
                </div>
              </div>

              {/* Requested Service, Material & Optional 3D Snapshot */}
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-atelier-bg p-4 border brass-hairline text-xs sm:grid-cols-2">
                <div>
                  <span className="text-atelier-muted">Hạng mục yêu cầu:</span>
                  <p className="mt-0.5 font-semibold text-atelier-ivory">
                    {selected.service_category?.title_vi ||
                      selected.service_type_label ||
                      'Khảo sát tư vấn tổng thể'}
                  </p>
                </div>
                <div>
                  <span className="text-atelier-muted">Chất liệu quan tâm:</span>
                  <p className="mt-0.5 font-semibold text-atelier-ivory">
                    {selected.preferred_material?.name_vi || 'Nhờ mang mẫu tư vấn'}
                  </p>
                </div>

                {selected.customizer_snapshot && (
                  <div className="sm:col-span-2 mt-1 flex items-center gap-3 rounded-lg bg-atelier-surface p-3 border brass-hairline">
                    <Box className="h-4 w-4 shrink-0 text-atelier-brass" />
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-white/30"
                      style={{ backgroundColor: selected.customizer_snapshot.colorHex }}
                    />
                    <div>
                      <p className="font-semibold text-atelier-brass">
                        Cấu hình 3D khách đã ướm thử:
                      </p>
                      <p className="text-atelier-ivory">
                        {selected.customizer_snapshot.presetLabelVi} —{' '}
                        {selected.customizer_snapshot.materialNameVi} (
                        {selected.customizer_snapshot.colorNameVi})
                      </p>
                    </div>
                  </div>
                )}

                {selected.customer_notes && (
                  <div className="sm:col-span-2 pt-1">
                    <span className="text-atelier-muted">Lời nhắn của khách:</span>
                    <p className="mt-1 rounded-lg bg-atelier-surface p-3 text-atelier-ivory">
                      {selected.customer_notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Signed Private Customer Chair Photos */}
              <div>
                <p className="text-xs font-semibold text-atelier-ivory">
                  Ảnh hiện trạng ghế khách gửi ({selected.photo_signed_urls?.length ?? 0} ảnh riêng
                  tư qua Signed URL):
                </p>
                {selected.photo_signed_urls && selected.photo_signed_urls.length > 0 ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selected.photo_signed_urls.map((signedUrl, idx) => (
                      <a
                        key={signedUrl}
                        href={signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border brass-hairline bg-atelier-bg"
                      >
                        <img
                          src={signedUrl}
                          alt={`Ảnh ghế khách gửi ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[10px] text-white">
                          <ExternalLink className="h-3 w-3" />
                          Mở ảnh gốc
                        </span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-atelier-muted">
                    Khách chưa đính kèm ảnh ghế trên web (có thể yêu cầu khách gửi thêm qua Zalo).
                  </p>
                )}
              </div>

              {/* Workshop CRM Controls */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-atelier-muted">
                    Trạng thái xử lý đơn
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as QuoteStatus)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                  >
                    {(Object.keys(QUOTE_STATUS_META) as QuoteStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {QUOTE_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-atelier-muted">
                    Báo giá dự kiến / Chốt đơn (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100000}
                    value={editEstimate}
                    onChange={(e) => setEditEstimate(e.target.value)}
                    placeholder="Ví dụ: 14500000"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-muted">
                  Ghi chú nội bộ xưởng Mr. Thuận (lịch hẹn khảo sát, số mét da, yêu cầu mút...)
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Ghi chú tiến độ khảo sát, mã quyển da mang đi..."
                  className="mt-1.5 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2.5 text-sm text-atelier-ivory"
                />
              </div>

              {feedback && (
                <p className="text-xs font-medium text-emerald-300">{feedback}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t brass-hairline pt-4">
                <button
                  type="button"
                  onClick={() => void handleDeleteQuote(selected.id)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Xóa hồ sơ</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-atelier-brass px-6 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Lưu cập nhật hồ sơ</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-atelier-surface p-8 text-center text-sm text-atelier-muted stitched-border">
              Chọn một hồ sơ báo giá bên trái để xem chi tiết &amp; cập nhật trạng thái.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
