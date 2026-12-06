import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { AdminDashboardSummary, AdminQuoteItem } from '../../types/domain';
import { QUOTE_STATUS_META, formatVnd } from '../../utils/format';

interface AdminOverviewTabProps {
  summary: AdminDashboardSummary;
  onOpenQuotesTab: (quote?: AdminQuoteItem) => void;
}

export function AdminOverviewTab({ summary, onOpenQuotesTab }: AdminOverviewTabProps) {
  const pendingCount =
    summary.quotes.contactedCount +
    summary.quotes.quotedCount +
    summary.quotes.inProgressCount;

  const kpiCards = [
    {
      label: 'Yêu cầu báo giá mới',
      value: summary.quotes.newCount,
      sub: `Tổng cộng ${summary.quotes.total} hồ sơ khách gửi`,
      icon: ClipboardList,
      accent: 'text-amber-300',
    },
    {
      label: 'Đang tư vấn & thi công',
      value: pendingCount,
      sub: `${summary.quotes.completedCount} đơn đã bàn giao hoàn tất`,
      icon: Clock,
      accent: 'text-sky-300',
    },
    {
      label: 'Công trình đã xuất bản',
      value: summary.catalog.publishedProjects,
      sub: `${summary.catalog.featuredBeforeAfter} cặp ảnh hiển thị Trước/Sau`,
      icon: Briefcase,
      accent: 'text-atelier-brass',
    },
    {
      label: 'Mẫu da & vải sẵn kho',
      value: summary.catalog.inStockMaterials,
      sub: `Trên tổng ${summary.catalog.totalMaterials} bộ sưu tập chất liệu`,
      icon: Layers,
      accent: 'text-emerald-300',
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-atelier-surface p-5 atelier-panel"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-atelier-muted">{card.label}</span>
                <Icon className={`h-5 w-5 ${card.accent}`} />
              </div>
              <p className="mt-3 font-display text-4xl font-bold tabular-nums text-atelier-ivory">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-atelier-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Quote Leads Table */}
      <div className="rounded-2xl bg-atelier-surface p-5 sm:p-6 atelier-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
              Yêu cầu báo giá &amp; khảo sát gần đây
            </h2>
            <p className="text-xs text-atelier-muted">
              Nhấn vào từng hồ sơ để xem ảnh ghế khách gửi, gọi điện hoặc cập nhật báo giá.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenQuotesTab()}
            className="min-h-[40px] rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg"
          >
            Quản lý toàn bộ báo giá
          </button>
        </div>

        {summary.recentQuotes.length === 0 ? (
          <div className="mt-6 rounded-xl bg-atelier-bg/70 p-8 text-center text-sm text-atelier-muted border brass-hairline">
            <Sparkles className="mx-auto h-6 w-6 text-atelier-brass" />
            <p className="mt-2 font-medium text-atelier-ivory">
              Chưa có yêu cầu báo giá mới nào trong danh sách.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b brass-hairline text-atelier-muted">
                  <th className="pb-3 font-semibold">Mã phiếu</th>
                  <th className="pb-3 font-semibold">Khách hàng &amp; Khu vực</th>
                  <th className="pb-3 font-semibold">Hạng mục / Mẫu chọn</th>
                  <th className="pb-3 font-semibold">Ảnh ghế</th>
                  <th className="pb-3 font-semibold">Báo giá dự kiến</th>
                  <th className="pb-3 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {summary.recentQuotes.map((q) => {
                  const st = QUOTE_STATUS_META[q.status];
                  return (
                    <tr
                      key={q.id}
                      onClick={() => onOpenQuotesTab(q)}
                      className="cursor-pointer hover:bg-atelier-elevated/60 transition-colors"
                    >
                      <td className="py-3.5 font-mono font-semibold text-atelier-brass">
                        {q.lead_code}
                      </td>
                      <td className="py-3.5">
                        <p className="font-semibold text-atelier-ivory">{q.customer_name}</p>
                        <p className="text-atelier-muted">
                          {q.phone} {q.address_area ? `• ${q.address_area}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 text-atelier-ivory">
                        <p>{q.service_category?.title_vi || q.service_type_label || 'Tư vấn chung'}</p>
                        {q.preferred_material && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-atelier-muted">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: q.preferred_material.color_hex }}
                            />
                            {q.preferred_material.name_vi}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5">
                        {q.photo_signed_urls?.length > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {q.photo_signed_urls.length} ảnh
                          </span>
                        ) : (
                          <span className="text-atelier-muted">Không đính kèm</span>
                        )}
                      </td>
                      <td className="py-3.5 font-semibold text-atelier-ivory">
                        {q.estimated_quote_vnd ? formatVnd(q.estimated_quote_vnd) : '—'}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                        >
                          {st.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
