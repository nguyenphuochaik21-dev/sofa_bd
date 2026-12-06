# Master Implementation Plan — Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)

## Goal Description

Build a production-grade, luxury craftsmanship personal-brand website, interactive 3D material customizer, and full-featured Admin CRM/CMS in `d:\sofa` for **Bọc Lại Ghế Sofa Bình Dương** led by Master Craftsman **Mr. Thuận** (Hotlines & Zalo: `0985.648.122` – `0974.173.066`).

The system combines three disciplines into a cohesive, maintainable monorepo-style workspace with strict separation of concerns (`frontend/`, `backend/`, `supabase/`):
1. **Principal Full-Stack Engineering:** Clean layered Node.js + TypeScript REST API (`backend/`), PostgreSQL + Row Level Security + Storage (`supabase/`), ES256 JWKS admin authentication, and living architecture/troubleshooting documentation (`ARCHITECTURE.md` & `AGENTS.md`).
2. **Luxury Brand UI/UX Design (100% Vietnamese):** Driven by the top-starred open-source design skills (`anthropics/skills/frontend-design` at **204.6k+ stars** and `nextlevelbuilder/ui-ux-pro-max-skill` at **159.1k+ stars**), grounded in tactile leather atelier aesthetics—warm obsidian espresso, saddle cognac, raw linen ivory, brushed brass hardware accents, and Vietnamese-optimized editorial typography (`Cormorant Garamond` + `Be Vietnam Pro`).
3. **3D Web Creative Engineering:** Interactive 360° Three.js / React Three Fiber seating showcase (`Ghế Sofa`, `Ghế Giám Đốc`, `Ghế Xe Hơi`) with physically based rendering (`MeshPhysicalMaterial` normal grain, roughness, clearcoat, and fabric sheen) for real-time material and color customization that feeds directly into customer quote requests.

```mermaid
flowchart LR
    subgraph Client["Frontend (d:/sofa/frontend — Vite + React 18 + TS + R3F)"]
        PublicUI["Public Atelier Website (VI)"]
        Viewer3D["3D PBR Seating Customizer"]
        AdminUI["Admin Portal (/admin)"]
    end

    subgraph Server["Backend API (d:/sofa/backend — Express + TS + Zod)"]
        PublicAPI["Public Catalog & Quote API"]
        AuthMW["ES256 JWKS + Role Guard"]
        AdminAPI["Admin CRUD & Media Upload API"]
    end

    subgraph Cloud["Supabase Cloud (usqgcmocnhajyxqbufkg)"]
        Auth["Supabase Auth (ES256)"]
        DB[("PostgreSQL + RLS")]
        BucketPub["Storage: site-media (Public)"]
        BucketPriv["Storage: quote-uploads (Private)"]
    end

    PublicUI -->|GET Catalog / POST Quote + Photos| PublicAPI
    Viewer3D -->|Snapshot Config -> Quote Form| PublicUI
    AdminUI -->|Sign In (sb_publishable)| Auth
    AdminUI -->|Bearer JWT + CRUD| AuthMW --> AdminAPI
    PublicAPI -->|sb_secret (Server-Only)| DB
    PublicAPI -->|Upload Customer Chair Photos| BucketPriv
    AdminAPI -->|sb_secret (Server-Only)| DB
    AdminAPI -->|Signed URLs & Asset Uploads| BucketPub
    AdminAPI -->|Read Customer Photos| BucketPriv
    AuthMW -.->|Verify JWT Signature| Auth
```

---

## User Review Required

> [!IMPORTANT]
> **Audit of [d:\sofa\.env.local](file:///d:/sofa/.env.local) (Completed During Discovery):**
> Our read-only inspection confirmed your [.env.local](file:///d:/sofa/.env.local) already contains valid modern Supabase credentials:
> - `SUPABASE_URL` — Verified online (`https://usqgcmocnhajyxqbufkg.supabase.co`).
> - `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) — Verified working with Supabase Auth v1 (replaces legacy `SUPABASE_ANON_KEY`; safe for browser Auth).
> - `SUPABASE_SECRET_KEY` (`sb_secret_...`) — Verified working with Supabase Storage v1 (`0` existing buckets; replaces legacy `SUPABASE_SERVICE_ROLE_KEY`; **strictly isolated to `backend/`**, never exposed to `frontend/`).
> - `SUPABASE_JWKS_URL` — Verified active (`ES256` asymmetric signing key).
>
> **Current Status of `DATABASE_URL` & `DIRECT_URL` in [d:\sofa\.env.local](file:///d:/sofa/.env.local#L7-L10):**
> You have added both `DATABASE_URL` (`:6543` transaction pooler) and `DIRECT_URL` (`:5432` session pooler for DDL migrations) pointing to `aws-1-ap-southeast-1.pooler.supabase.com` — great!
> - **Action Needed Before Phase 1 Migrations:** Both URLs currently still contain the literal placeholder `[YOUR-PASSWORD]`. Please replace `[YOUR-PASSWORD]` (removing the `[` `]` brackets as well) with your actual Supabase Database Password (if needed, reset/view it in **Supabase Dashboard → Project Settings → Database → Database password**; if the password contains `@`, `#`, `:`, `/`, or `%`, URL-encode those characters or use an alphanumeric password).
> - **Optional Additions (Otherwise Smart Defaults Used Automatically):**
> ```dotenv
> PORT=4000
> FRONTEND_URL=http://localhost:5173
> ADMIN_INITIAL_EMAIL=admin@bocghesofabinhduong.vn
> ADMIN_INITIAL_PASSWORD=[CHOOSE_STRONG_PASSWORD]
> ```

> [!WARNING]
> **Local Node.js Runtime Not Yet Installed on System:**
> During discovery, we checked `PATH`, `C:\`, `D:\`, and WinGet packages: `git v2.56.1` and `winget v1.30.310` are installed, whereas `node` and `npm` are not yet installed on this machine (and `python` is only the Windows Store stub).
> - **Proposed Resolution in Phase 1 (Step 1.0):** Install **Node.js 22 LTS** cleanly via `winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements`.
> - Because `python` is not installed, for the `ui-ux-pro-max` skill we will also include a zero-dependency Node.js companion script (`search.mjs`) alongside its CSV design databases so design queries work natively without needing Python.

> [!NOTE]
> **Deliberate Tech Stack Pinning for 3D WebGL Stability:**
> For `d:\sofa\frontend`, we will use **Vite 6 + React `18.3.1` + TypeScript 5 + `@react-three/fiber` `^8.17` + `@react-three/drei` `^9.120` + `three` `^0.170`**. Pinning React `18.3.1` (instead of React 19) guarantees 100% peer-dependency and reconciler stability across the Three.js / R3F / Drei ecosystem while keeping full modern TypeScript and Tailwind capabilities.

---

## Open Questions

1. **Node.js Installation:** Do you approve installing **Node.js 22 LTS** via `winget` at the start of Phase 1 (or do you already have Node.js in a custom folder you'd like us to use)?
2. **Database Migration Mode (`DATABASE_URL` vs. SQL Editor):** Would you like to paste `DATABASE_URL` into [d:\sofa\.env.local](file:///d:/sofa/.env.local) so I can execute SQL schema & RLS migrations automatically from CLI, or would you prefer to run the generated SQL file manually in Supabase Dashboard's SQL Editor?
3. **Initial `/admin` Login Credentials:** Would you like to set your preferred `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD` in [d:\sofa\.env.local](file:///d:/sofa/.env.local) now, or have Phase 1 generate a secure initial admin login for Mr. Thuận that you can change anytime?

---

## Luxury Aesthetic & Design System Specification (Pre-Code Token Plan)

Per `/plan` mode, no workspace files were written yet; in **Phase 1 Step 1.1**, we will install both `anthropics/skills/frontend-design` (**204.6k⭐**) and `nextlevelbuilder/ui-ux-pro-max-skill` (**159.1k⭐**) into `d:\sofa\.agents\skills\`. Following `frontend-design`'s mandatory pre-code design discipline, here is our bespoke visual system grounded in physical upholstery craftsmanship:

### 1. Core Named Color Palette (6 Semantic Hex Tokens)
| Token Name | CSS Variable | Hex | Role & Craftsmanship Grounding |
| :--- | :--- | :--- | :--- |
| **Obsidian Espresso** | `--bg-atelier` | `#14100E` | Primary dark ground inspired by hand-dyed dark espresso hide (warm umber-black, avoiding sterile `#111`). |
| **Smoked Walnut** | `--bg-surface` | `#211A16` | Elevated cabinetry/panel surface for swatch trays, service showcases, and 3D stage framing. |
| **Saddle Cognac** | `--accent-leather` | `#9E5A34` | Full-grain Italian aniline cowhide tone used for tactile tags, active states, and craftsmanship markers. |
| **Brushed Brass** | `--accent-brass` | `#C8A46B` | Primary interactive CTA, focus rings (`2px`), and upholstery hardware hairlines (Contrast `6.9:1` on `#14100E`). |
| **Raw Linen Ivory** | `--ink-ivory` / `--bg-linen` | `#F3EDE2` | Primary display/reading ink on dark sections AND warm daylight background for alternating high-clarity sections (Quote Form & Technical Specs). |
| **Chalk Taupe** | `--ink-muted` | `#B8ACA0` | Tailor's chalk secondary prose and dimension/warranty metadata (Contrast `7.4:1` on `#14100E`). |

### 2. Vietnamese-Native Typography Pairing
- **Editorial Display & Section Headings:** **`Cormorant Garamond`** (`500 Medium`, `600 SemiBold`, `700 Bold`, `600 Italic`) — Selected specifically because its Vietnamese glyph diacritics (`ẫ`, `ệ`, `ử`, `ố`, `ặ`, `Đ`) are authentically drawn with generous vertical clearance, giving high-fashion European leather-atelier authority without broken accents.
- **Body Copy, Specs, Controls & Admin Portal:** **`Be Vietnam Pro`** (`400`, `500`, `600`) — Engineered specifically for Vietnamese legibility across dense technical descriptions, pricing estimates, mobile buttons, and CRM tables.

### 3. Anti-Slop & Editorial Layout Principles
- **One Signature Centerpiece:** Rather than scattering generic fade-up animations or identical SaaS cards on every block, boldness is concentrated in the **Interactive 3D & Tactile Material Atelier** and **Drag-to-Compare Before/After Restoration Stage**, framed with subtle twin-needle saddle-stitch rules (`1px dashed rgba(200, 164, 107, 0.28)`).
- **Alternating Dark/Warm-Linen Cadence:** Opens in deep `Obsidian Espresso` (`#14100E`) to spotlight leather sheen and lighting -> transitions to `Raw Linen Ivory` (`#F3EDE2`) for transparent 4-step workflow & consultation booking -> returns to `Smoked Walnut` (`#211A16`) for the 3D Atelier & Swatch Book.
- **Zero Generic Clichés:** No single-word colored/italicized headline gimmicks, no ALL-CAPS tracked eyebrows on every block, no `→` suffixes on buttons, and numbered markers (`01–04`) used *strictly* on Mr. Thuận's true 4-step restoration sequence.

```text
+-----------------------------------------------------------------------------------+
| [Logo: Bọc Lại Ghế Sofa Bình Dương — Mr. Thuận]   Dịch Vụ | Chất Liệu | 3D | Báo Giá |
+---------------------------------------------+-------------------------------------+
| Nghệ thuật phục hồi & bọc da thủ công       |                                     |
| trực tiếp tại xưởng Bình Dương              |   [Bespoke Studio Sofa Imagery /    |
|                                             |    Quick Toggle -> 360° 3D Preview] |
| Khảo sát mẫu da tận nơi miễn phí.           |                                     |
| Bảo hành đường may & mút D40 dài hạn.       |   +-------------------------------+ |
|                                             |   | Swatch: [Cognac][Espresso]    | |
| [Đặt lịch xem mẫu tận nơi] [Gọi 0985648122] |   +-------------------------------+ |
+---------------------------------------------+-------------------------------------+
| Cam kết xưởng trực tiếp  |  4 bước quy trình rõ ràng  |  Phủ sóng toàn Bình Dương |
+-----------------------------------------------------------------------------------+
```

---

## Proposed Changes

Execution is organized into **6 strictly gated phases**. After each phase, we run builds/tests, update `ARCHITECTURE.md` & `AGENTS.md`, report verification results, and wait for your confirmation before advancing.

---

### Phase 1: Skill Installation, Runtime, Supabase Schema/Storage & Living Docs

#### [NEW] [SKILL.md](file:///d:/sofa/.agents/skills/frontend-design/SKILL.md)
#### [NEW] [SKILL.md](file:///d:/sofa/.agents/skills/ui-ux-pro-max/SKILL.md)
- Download `anthropics/skills/skills/frontend-design` (`SKILL.md` + `LICENSE.txt`) and `nextlevelbuilder/ui-ux-pro-max-skill` (`SKILL.md`, `references/`, `data/` CSV palettes/fonts/UX rules + Node `scripts/search.mjs` helper) into `d:\sofa\.agents\skills\` for native Antigravity workspace discovery.

#### [NEW] [IMPLEMENTATION_PLAN.md](file:///d:/sofa/IMPLEMENTATION_PLAN.md)
#### [NEW] [ARCHITECTURE.md](file:///d:/sofa/ARCHITECTURE.md)
#### [NEW] [AGENTS.md](file:///d:/sofa/AGENTS.md)
- Initialize the workspace master plan, full directory/API/DB architecture map, coding conventions, and initial **"Where to Fix What" Troubleshooting Matrix** (updated at the end of every phase).

#### [NEW] [001_initial_schema.sql](file:///d:/sofa/supabase/migrations/001_initial_schema.sql)
#### [NEW] [002_rls_and_storage_policies.sql](file:///d:/sofa/supabase/migrations/002_rls_and_storage_policies.sql)
#### [NEW] [seed_data.sql](file:///d:/sofa/supabase/seed/seed_data.sql)
- Complete PostgreSQL schema with `updated_at` triggers, indexes, foreign keys, and strict RLS policies:

```mermaid
erDiagram
    ADMIN_PROFILES {
        uuid id PK "FK -> auth.users.id"
        text email UK
        text full_name
        text role "owner | admin | staff"
        boolean is_active
    }
    SITE_SETTINGS {
        int id PK "Singleton = 1"
        text brand_name
        text owner_name
        jsonb hotlines
        jsonb workflow_steps
        jsonb warranty_badges
        jsonb hero_content
    }
    SERVICE_CATEGORIES {
        uuid id PK
        text slug UK
        text title_vi
        text subtitle_vi
        text description_vi
        bigint price_from_vnd
        text price_note_vi
        int warranty_months
        text cover_image_url
        text model_3d_preset "sofa | executive_chair | car_seat | office_chair"
        int display_order
        boolean is_active
    }
    MATERIALS {
        uuid id PK
        text code UK
        text name_vi
        text category "cowhide_leather | microfiber_leather | luxury_fabric | velvet"
        text origin_vi
        text color_name_vi
        text color_hex
        jsonb pbr_config "roughness, normalScale, sheen, clearcoat, maps"
        jsonb swatches_json
        text price_tier "standard | premium | bespoke"
        boolean in_stock
    }
    PORTFOLIO_PROJECTS {
        uuid id PK
        text slug UK
        text title_vi
        text client_area_vi
        uuid service_category_id FK
        uuid material_id FK
        text style "modern_minimalist | luxury_executive | neoclassical | automotive_bespoke"
        text before_image_url
        text after_image_url
        jsonb gallery_urls
        jsonb model_3d_config
        boolean is_before_after_featured
        boolean is_published
    }
    QUOTE_REQUESTS {
        uuid id PK
        text lead_code UK "e.g. BG-2026-0001"
        text customer_name
        text phone
        text zalo_phone
        text address_area
        uuid service_category_id FK
        uuid preferred_material_id FK
        text preferred_color_hex
        text customer_notes
        text[] photo_paths "Private quote-uploads bucket"
        jsonb customizer_snapshot "Optional 3D config snapshot"
        text status "new | contacted | quoted | in_progress | completed | cancelled"
        bigint estimated_quote_vnd
        text admin_notes
    }

    SERVICE_CATEGORIES ||--o{ PORTFOLIO_PROJECTS : categorizes
    MATERIALS ||--o{ PORTFOLIO_PROJECTS : crafted_with
    SERVICE_CATEGORIES ||--o{ QUOTE_REQUESTS : requested_for
    MATERIALS ||--o{ QUOTE_REQUESTS : preferred_in
```

- **Storage Buckets:**
  - `site-media` (**Public Read / Admin Write**): Service covers, Before/After restoration pairs, portfolio galleries, PBR material textures.
  - `quote-uploads` (**Private / Admin Signed-URL Read**): Customer-uploaded photos of worn sofas/car seats/chairs (protects customer home/vehicle privacy!).

---

### Phase 2: Backend API Architecture (`d:\sofa\backend`)

#### [NEW] [env.ts](file:///d:/sofa/backend/src/config/env.ts) & [supabase.ts](file:///d:/sofa/backend/src/config/supabase.ts)
- Loads `d:\sofa\.env.local` via `dotenv`, validates required variables with Zod, and initializes `supabaseAdmin` (`createClient(SUPABASE_URL, SUPABASE_SECRET_KEY)`).

#### [NEW] [authMiddleware.ts](file:///d:/sofa/backend/src/middlewares/authMiddleware.ts)
- Verifies `Authorization: Bearer <access_token>` against `SUPABASE_JWKS_URL` (`ES256` asymmetric verification via `jose`) and confirms an active record in `admin_profiles`.
- Paired with `errorMiddleware.ts`, `rateLimitMiddleware.ts`, `validateMiddleware.ts`, and `uploadMiddleware.ts` (Multer memory buffer, max 5 files × 8MB, JPEG/PNG/WebP magic-byte & MIME check).

#### [NEW] Backend Domain Modules (`d:\sofa\backend/src/modules/*`)
Each module follows strict `controller.ts` → `service.ts` → `repository.ts` → `dto.ts` separation:

| Module | Public Endpoints | Protected Admin Endpoints (`requireAdmin`) |
| :--- | :--- | :--- |
| `health` | `GET /api/v1/health` | — |
| `settings` | `GET /api/v1/settings` | `PUT /api/v1/admin/settings` |
| `services` | `GET /api/v1/services`, `GET /api/v1/services/:slug` | `GET /api/v1/admin/services`, `POST`, `PATCH /:id`, `DELETE /:id` |
| `materials` | `GET /api/v1/materials` | `GET /api/v1/admin/materials`, `POST`, `PATCH /:id`, `DELETE /:id` |
| `projects` | `GET /api/v1/projects`, `GET /api/v1/projects/:slug` | `GET /api/v1/admin/projects`, `POST`, `PATCH /:id`, `DELETE /:id` |
| `quotes` | `POST /api/v1/quotes` (multipart photos + JSON) | `GET /api/v1/admin/quotes`, `GET /:id` (with signed photo URLs), `PATCH /:id`, `DELETE /:id` |
| `uploads` | — | `POST /api/v1/admin/uploads` (uploads to `site-media` bucket) |
| `dashboard` | — | `GET /api/v1/admin/dashboard/summary` |

#### [NEW] [setupStorageAndSeed.ts](file:///d:/sofa/backend/src/scripts/setupStorageAndSeed.ts) & API Integration Tests (`d:\sofa\backend/tests/*`)
- Idempotent setup script creating `site-media` & `quote-uploads` buckets, seeding rich Vietnamese content for Mr. Thuận's services/materials/projects/settings, and provisioning the initial Admin account.
- Automated Vitest + Supertest suite covering validation, public endpoints, auth rejection (`401`/`403`), and quote creation.

---

### Phase 3: Frontend Foundation, Bespoke Photorealistic Assets & Customer Website (`d:\sofa\frontend`)

#### [NEW] Bespoke Photorealistic Visual Assets (`d:\sofa\frontend/public/assets/*`)
Generated via `image-generator` subagent with studio art direction and uploaded/synced to `site-media`:
1. **Hero Atelier Scene:** Cognac Italian full-grain leather sofa with twin-needle saddle stitching, warm directional workshop lighting, leather swatch book & brass shears.
2. **4 Service Showcase Visuals:** Luxury Home Sofa (`Ghế Sofa`), Bespoke Diamond-Stitched Car Seat (`Ghế Xe Hơi`), Walnut & Leather Director Chair (`Ghế Giám Đốc`), and Office Chair / Structural Foam & Frame Restoration (`Ghế Văn Phòng & Phục Hồi Khung Đệm`).
3. **3 Matched Before/After Restoration Pairs:** Identical camera framing comparing worn/peeling furniture vs. newly reupholstered results (L-Sofa, Director Chair, Car Interior).
4. **4 Macro Tactile Material Close-ups:** Italian Cowhide grain, Nappa Microfiber, Deep Velvet sheen, and Belgian Woven Fabric.

#### [NEW] [vite.config.ts](file:///d:/sofa/frontend/vite.config.ts) & Core Architecture (`src/styles/`, `src/services/`, `src/types/`, `src/hooks/`)
- Reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` cleanly from root `d:\sofa\.env.local` **without** exposing `SUPABASE_SECRET_KEY` to client code.
- Design system tokens (`tokens.css`) implementing the 6 semantic colors, `Cormorant Garamond` + `Be Vietnam Pro` scale, accessible focus rings, and `prefers-reduced-motion` support.

#### [NEW] Customer Website Modules (`d:\sofa\frontend/src/features/*` & `src/components/*`)
- **Personal-Brand Hero & Trust Architecture (`features/home/`):** Highlights **Mr. Thuận**, direct workshop pricing, warranty commitment, Bình Dương & neighboring province coverage (`Thủ Dầu Một, Thuận An, Dĩ An, Bến Cát, Tân Uyên, TP.HCM, Đồng Nai`), and the **4-Step Workflow**:
  1. *Gửi ảnh ghế qua Zalo / Website*
  2. *Mr. Thuận mang mẫu da/vải tư vấn tận nơi miễn phí*
  3. *Gia công tỉ mỉ & phục hồi kết cấu tại xưởng*
  4. *Bàn giao tận nhà & kích hoạt phiếu bảo hành*
- **Service Categories & Structural Restoration Breakdown (`features/services/`):** Interactive service cards + detail views showing frame reinforcement, spring repair, D40 high-resilience foam upgrade, estimated pricing tiers, and turnaround time.
- **Interactive Drag-to-Compare Before/After Stage (`components/common/BeforeAfterSlider.tsx`):** Pointer/touch/keyboard accessible comparison slider (`role="slider"`, `aria-valuenow`) with craftsman notes on what was restored.
- **Material & Color Swatch Explorer (`features/materials/`):** Filter by `Da bò nhập khẩu`, `Da Microfiber`, `Vải nhung & bố cao cấp`, inspect macro grain zoom, view durability/water-resistance ratings, and launch live 3D preview.
- **Filterable Portfolio Gallery (`features/portfolio/`):** Filter completed Bình Dương projects by seating type, material, and aesthetic style (`Modern Minimalist`, `Luxury Executive`, `Neoclassical`, `Automotive Bespoke`).
- **Online Quote & Consultation Booking Form (`features/quote/`):** Multi-photo drag-and-drop uploader (client preview + compression/validation), phone/Zalo fields, address/district selector, optional pre-filled 3D configuration badge, instant lead code confirmation (`BG-2026-XXXX`), and 1-click Zalo follow-up link.
- **Persistent Conversion Bar & Floating Quick-Action Dock (`components/conversion/FloatingContactDock.tsx`):** Instant click-to-call (`0985.648.122` / `0974.173.066`) and Zalo chat triggers tailored for desktop and thumb-friendly mobile bottom bar (`>= 44×44px` touch targets).

---

### Phase 4: Interactive 3D Seating Viewer & Live PBR Material Customizer (`d:\sofa\frontend/src/three`)

#### [NEW] [AtelierCanvas.tsx](file:///d:/sofa/frontend/src/three/AtelierCanvas.tsx) & [pbrPresets.ts](file:///d:/sofa/frontend/src/three/materials/pbrPresets.ts)
- Lazy-loaded (`React.lazy` + `<Suspense>`) WebGL studio scene using `@react-three/fiber` and `@react-three/drei` (`OrbitControls` with smooth damping, polar limits, pinch-to-zoom, 360° auto-turntable toggle, `ContactShadows`, and warm studio lighting).
- **Physically Based Rendering (`THREE.MeshPhysicalMaterial`):** High-resolution tileable procedural/baked normal and roughness maps simulating:
  - *Da Bò Ý Cao Cấp (Full-Grain Cowhide):* Pronounced organic pebble normal grain, medium-low roughness (`0.42`), subtle natural oil `clearcoat` (`0.18`).
  - *Da Microfiber / Nappa Ô Tô:* Fine micro-grain normal map, satin finish (`roughness: 0.36`, `clearcoat: 0.25`).
  - *Nhung Tuyết Nhập Khẩu (Luxury Velvet):* Directional fiber micro-normal with physical `sheen: 1.0`, `sheenRoughness: 0.35`, and grazing-angle highlight tint.
  - *Vải Bố / Nỉ Dệt Thoi (Woven Fabric):* Cross-hatch woven normal map, matte tactile roughness (`0.82`), soft `sheen: 0.4`.

#### [NEW] Parametric Multi-Zone 3D Seating Models (`d:\sofa\frontend/src/three/models/*`)
1. **`LuxurySofaModel.tsx` (`Ghế Sofa Luxury`):** 3-seat & chaise lounge silhouette with beveled seat/backrest cushions, extruded piped leather welt seams (`TubeGeometry` contrast/matching stitching), bolster pillows, and tapered walnut/brass legs.
2. **`ExecutiveChairModel.tsx` (`Ghế Giám Đốc`):** High-back ergonomic lumbar/headrest cushions, stitched horizontal channels, curved walnut-and-brushed-brass armrests, pneumatic column, and 5-star caster base.
3. **`CarSeatModel.tsx` (`Ghế Xe Hơi Bespoke`):** Contoured sport-luxury bucket bolsters, integrated headrest, diamond-quilted center insert zone, contrast stitching piping, and recline base.
- *Extensibility:* Also includes a `.glb` loader adapter (`CustomGlbModel.tsx`) if an Admin attaches an external `.glb` asset URL to a project in Supabase Storage.
- **Interactive Inspection Hotspots & Conversion Bridge:** Clickable 3D pins (*Đường chỉ khâu đôi*, *Đệm mút đúc D40*, *Khung gỗ sồi / Chân đồng*) + **"Nhận báo giá mẫu 3D đang chọn"** button that opens/scrolls to the Quote Form with the active model, material, and color pre-selected.

---

### Phase 5: Protected Admin Management Portal (`/admin`)

#### [NEW] Admin Auth & Layout (`d:\sofa\frontend/src/features/admin/*`)
- `/admin/login`: Supabase Auth email/password sign-in (`supabase.auth.signInWithPassword`), role verification against `/api/v1/admin/dashboard/summary`, automatic session refresh, and unauthorized sign-out guard.
- Clean Vietnamese sidebar dashboard layout optimized for fast daily workshop operations by Mr. Thuận:
  1. **Tổng Quan (`DashboardKPIs.tsx`):** Real-time cards for *Yêu cầu báo giá mới*, *Lịch hẹn khảo sát chờ xử lý*, *Dự án đã đăng*, *Mẫu chất liệu đang sẵn kho*, plus recent leads quick-action table.
  2. **Quản Lý Báo Giá & Khách Hàng (`LeadsManager.tsx`):** Filter by status (`Mới` → `Đã liên hệ` → `Đã báo giá` → `Đang thi công` → `Hoàn thành`), inspect customer-uploaded worn chair photos in a lightbox (via secure signed URLs), view customer's 3D customizer snapshot if attached, 1-click Call / Open Zalo (`https://zalo.me/<phone>`), record estimated quote VND, and save internal workshop notes.
  3. **Quản Lý Dịch Vụ (`ServicesManager.tsx`):** Create/edit/reorder service categories, descriptions, starting prices, warranty duration, cover images, and linked 3D preset.
  4. **Quản Lý Dự Án & Before/After (`PortfolioManager.tsx`):** Upload Before & After photos directly to `site-media` bucket, link service & material, toggle *Hiển thị thanh kéo Before/After trang chủ*, and configure 3D showcase flags.
  5. **Quản Lý Chất Liệu & Bảng Màu (`MaterialsManager.tsx`):** CRUD for cowhide/microfiber/velvet/fabric catalogs, origin, color hex + swatches, PBR roughness/sheen sliders with live preview, and stock toggle.
  6. **Cấu Hình Website & Thông Tin Liên Hệ (`SettingsManager.tsx`):** Edit Mr. Thuận's bio, hotlines (`0985.648.122`, `0974.173.066`), Zalo numbers, workshop coverage areas, hero copy, and warranty commitments without touching code.

---

### Phase 6: End-to-End Verification, Performance Polish & Finalizing Codebase Maps

#### [MODIFY] [ARCHITECTURE.md](file:///d:/sofa/ARCHITECTURE.md) & [AGENTS.md](file:///d:/sofa/AGENTS.md)
- Complete the exhaustive file-by-file responsibility guide, exact DB/Storage/API contracts, and the **"Where to Fix What" Troubleshooting Matrix** mapping every UI section, 3D shader/model behavior, form upload flow, Auth guard, and Admin CRUD operation to exact file paths and function names.
- Responsive QA (`375px` mobile, `768px` tablet, `1440px` desktop), WCAG contrast & keyboard focus verification, lazy-chunk bundle size check for Three.js, and full E2E browser walkthrough.

---

## Verification Plan

### Automated Tests & Build Gates (Run at the End of Every Phase)
1. **Type-Checking & Production Builds:**
   ```powershell
   cd d:\sofa\backend; npm run typecheck; npm run build
   cd d:\sofa\frontend; npm run typecheck; npm run build
   ```
2. **Backend Automated Unit & API Integration Tests (Vitest + Supertest):**
   ```powershell
   cd d:\sofa\backend; npm test
   ```
   - Verifies `/api/v1/health`, public catalog endpoints, Zod validation errors on invalid quote payloads, multipart image validation, and `401`/`403` enforcement on all `/api/v1/admin/*` endpoints without a valid ES256 Admin JWT.
3. **Frontend Component & Customizer State Tests (Vitest + Testing Library):**
   ```powershell
   cd d:\sofa\frontend; npm test
   ```
   - Verifies Before/After slider keyboard/pointer logic, Material Explorer filtering, Quote Form validation + 3D customizer prefill payload, and floating hotline/Zalo links (`0985.648.122` & `0974.173.066`).

### End-to-End Live Verification (Browser Subagent + Live Supabase)
1. Launch `backend` (`http://localhost:4000`) and `frontend` (`http://localhost:5173`) against live Supabase (`usqgcmocnhajyxqbufkg`).
2. Verify 100% Vietnamese luxury editorial rendering, diacritic legibility, mobile sticky Zalo/Call bar, Before/After drag slider, and 3D 360° customizer switching models (`Ghế Sofa`, `Ghế Giám Đốc`, `Ghế Xe Hơi`) and PBR materials smoothly without console/WebGL errors.
3. Submit a real test Quote Request with a sample chair photo + 3D customizer selection -> log into `/admin` -> verify the new lead, inspect the private signed photo URL, transition status `Mới` -> `Đã báo giá`, and verify live updates across the portal.
