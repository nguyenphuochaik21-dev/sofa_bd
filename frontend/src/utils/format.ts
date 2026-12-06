import type {
  MaterialCategory,
  Model3dPreset,
  ProjectStyle,
  QuoteStatus,
} from '../types/domain';

export function formatVnd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Liên hệ báo giá';
  }
  return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
}

export function normalizeDigits(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

export function buildTelHref(phone: string): string {
  return `tel:${normalizeDigits(phone)}`;
}

export function buildZaloHref(phone: string): string {
  return `https://zalo.me/${normalizeDigits(phone)}`;
}

export const MATERIAL_CATEGORY_LABELS: Record<MaterialCategory | 'all', string> = {
  all: 'Tất cả chất liệu',
  cowhide_leather: 'Da bò thật nhập khẩu',
  microfiber_leather: 'Da Nappa & Microfiber',
  velvet: 'Vải nhung tuyết Bỉ',
  luxury_fabric: 'Vải bố & nỉ dệt thoi',
};

export const STYLE_LABELS: Record<ProjectStyle | 'all', string> = {
  all: 'Mọi phong cách',
  modern_minimalist: 'Hiện đại tối giản',
  luxury_executive: 'Sang trọng lãnh đạo',
  neoclassical: 'Tân cổ điển quý phái',
  automotive_bespoke: 'Cá nhân hóa Ô tô',
};

export const MODEL_PRESET_LABELS: Record<Model3dPreset, string> = {
  sofa: 'Ghế Sofa Góc Luxury',
  executive_chair: 'Ghế Giám Đốc Ốp Gỗ',
  car_seat: 'Ghế Xe Hơi Bespoke',
  office_chair: 'Ghế Văn Phòng Công Thái Học',
};

export const QUOTE_STATUS_META: Record<
  QuoteStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'Mới tiếp nhận',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  },
  contacted: {
    label: 'Đã liên hệ',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  },
  quoted: {
    label: 'Đã gửi báo giá',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
  },
  in_progress: {
    label: 'Đang thi công tại xưởng',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
  },
  completed: {
    label: 'Đã bàn giao & bảo hành',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  },
};
