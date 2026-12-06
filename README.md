# Bọc Lại Ghế Sofa Bình Dương — Mr. Thuận

Website thương hiệu cá nhân cao cấp, Phòng thử chất liệu ghế 3D `360°` (PBR WebGL) và Hệ thống Quản trị Khách hàng & Danh mục (`/admin`) dành cho xưởng **Bọc Lại Ghế Sofa Bình Dương** — Nghệ nhân trưởng **Mr. Thuận** (`0985.648.122` – `0974.173.066`).

---

## 1. Kiến trúc Hệ thống

- **`frontend/`**: Vite 6 + React 18 + TypeScript + Tailwind CSS + Three.js (`@react-three/fiber`, `@react-three/drei`) + bộ máy nhuộm sắc độ vân da/vải `OKLab` thời gian thực.
- **`backend/`**: Node.js + Express 4 + TypeScript (`ESM`) + Zod + xác thực JWT bất đối xứng `ES256` qua Supabase JWKS + Supabase Storage Signed URLs.
- **`api/index.js` & `vercel.json`**: Bộ điều hợp Serverless giúp triển khai đồng bộ cả Frontend SPA và Backend REST API (`/api/v1/*`) trên **cùng 1 dự án Vercel**.
- **`supabase/`**: SQL schema migrations, chính sách bảo mật RLS trên toàn bộ 6 bảng, cấu hình Storage buckets (`site-media` công khai & `quote-uploads` riêng tư) và dữ liệu mẫu tiếng Việt.

---

## 2. Hướng dẫn Triển khai lên Vercel (1-Click Full-Stack)

1. Truy cập [Vercel Dashboard](https://vercel.com/new) và chọn **Import Git Repository** -> chọn kho mã nguồn `nguyenphuochaik21-dev/sofa_bd`.
2. Giữ nguyên **Root Directory** là `./` (mặc định) — Vercel sẽ tự động đọc cấu hình trong `vercel.json`:
   - **Install Command:** `npm install && npm --prefix backend install && npm --prefix frontend install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `frontend/dist`
3. Tại mục **Environment Variables** trên Vercel, thêm 4 biến bắt buộc sau (lấy từ tệp `.env.local` ở máy của bạn):

   | Tên biến (`Key`) | Giá trị (`Value`) | Ghi chú |
   | :--- | :--- | :--- |
   | `SUPABASE_URL` | `https://<project-ref>.supabase.co` | URL dự án Supabase |
   | `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` | Khóa công khai cho trình duyệt & đăng nhập `/admin` |
   | `SUPABASE_SECRET_KEY` | `sb_secret_...` | Khóa bí mật chỉ chạy trong Serverless `/api/*` |
   | `SUPABASE_JWKS_URL` | `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` | Dùng xác thực phiên Admin `ES256` |

   *(Mẹo: Bạn có thể dùng nút **Import `.env`** trên Vercel để tải lên `.env.local` — hệ thống đã tự động chuyển `VITE_API_BASE_URL` sang `/api/v1` khi chạy trên Vercel).*
4. Bấm **Deploy**. Sau khi hoàn tất (~1–2 phút):
   - Trang khách hàng hoạt động tại `https://<ten-du-an>.vercel.app/`
   - Trang quản trị dành cho Mr. Thuận hoạt động tại `https://<ten-du-an>.vercel.app/admin`
   - API kiểm tra trạng thái hoạt động tại `https://<ten-du-an>.vercel.app/api/v1/health`

---

## 3. Chạy tại máy cục bộ (Local Development)

Sao chép `.env.example` thành `.env.local`, điền thông tin Supabase và chạy:

```bash
# Khởi tạo bảng SQL, RLS, Storage Buckets & dữ liệu mẫu trên Supabase
npm run db:setup

# Chạy máy chủ Backend (:4000) và Frontend (:5173)
npm run dev:backend
npm run dev:frontend

# Kiểm tra bản dựng và chạy toàn bộ kiểm thử tự động
npm run build
npm test
```

Xem chi tiết cấu trúc thư mục và bảng tra cứu xử lý sự cố tại [ARCHITECTURE.md](./ARCHITECTURE.md).
