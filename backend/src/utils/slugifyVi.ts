/**
 * Converts a Vietnamese title into a clean URL-safe slug.
 * Example: "Bọc Ghế Giám Đốc Gỗ Óc Chó" -> "boc-ghe-giam-doc-go-oc-cho"
 */
export function slugifyVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
