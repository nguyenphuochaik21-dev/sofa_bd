# ARCHITECTURE.md — Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)

> **Living Architecture & Debugging Map**
> Updated continuously at the end of every phase. Start here before investigating bugs, modifying schemas, or adding features.

---

## 1. System Overview & Brand Context

- **Brand:** Bọc Lại Ghế Sofa Bình Dương
- **Master Craftsman:** Mr. Thuận (Direct workshop craftsmanship, on-site swatch consultation in Bình Dương & neighboring provinces)
- **Hotlines & Zalo:** `0985.648.122` – `0974.173.066`
- **UI Language:** 100% Vietnamese (`Cormorant Garamond` editorial headings + `Be Vietnam Pro` body/UI)
- **Aesthetic System:** Tactile Luxury Leather Atelier (`#14100E` Obsidian Espresso, `#211A16` Smoked Walnut, `#9E5A34` Saddle Cognac, `#C8A46B` Brushed Brass, `#F3EDE2` Raw Linen Ivory, `#B8ACA0` Chalk Taupe)

---

## 2. Repository Directory Responsibility Tree

```text
d:\sofa\
├── .env.local                      # Single source of truth for runtime secrets (NEVER committed)
├── .env.example                    # Safe environment variable template
├── .gitignore                      # Excludes .env*, node_modules, dist
├── package.json                    # Root orchestration scripts (db:setup, db:verify, dev, build, test)
├── vercel.json                     # Unified Full-Stack Vercel config (SPA frontend/dist + /api/* serverless)
├── api/
│   └── index.js                    # Vercel Serverless Function adapter forwarding /api/* to backend/dist/app.js
├── README.md                       # Quickstart & step-by-step Vercel deployment guide
├── IMPLEMENTATION_PLAN.md          # Approved 6-phase master execution blueprint
├── ARCHITECTURE.md                 # THIS FILE — System architecture, DB/API contracts & debugging matrix
├── AGENTS.md                       # Engineering rules, design guardrails & agent workflow instructions
│
├── .agents/
│   └── skills/
│       ├── frontend-design/        # Anthropic's studio-grade frontend design skill (204k+ stars)
│       └── ui-ux-pro-max/          # UI/UX Pro Max intelligence + CSV palettes/fonts/UX + search.mjs
│
├── supabase/                       # Phase 1 COMPLETE
│   ├── migrations/
│   │   ├── 001_initial_schema.sql  # 6 core tables, triggers, indexes, BG-YYYY-XXXX lead sequence
│   │   ├── 002_rls_and_storage_policies.sql # Row Level Security + Storage bucket policies
│   │   └── 003_performance_indexes.sql # High-volume pagination & search composite indexes
│   ├── seed/
│   │   └── seed_data.sql           # Authentic Vietnamese services, PBR materials, projects & settings
│   └── scripts/
│       └── migrate_and_seed.mjs    # Idempotent DDL runner, Storage provisioner, Admin user seeder & verifier
│
├── backend/                        # Phase 2 COMPLETE (Node.js + Express + TypeScript + Zod + Jose)
│   ├── package.json                # Scripts: dev, build, start, typecheck, test
│   ├── tsconfig.json               # Strict NodeNext ESM TypeScript configuration
│   ├── tsconfig.build.json         # Production build configuration (-> dist/)
│   ├── vitest.config.ts            # Integration test runner config
│   ├── src/
│   │   ├── app.ts                  # Express app factory, Helmet, CORS, route mounting
│   │   ├── server.ts               # HTTP listener (:4000) & graceful shutdown
│   │   ├── config/
│   │   │   ├── env.ts              # Loads d:\sofa\.env.local & validates with Zod
│   │   │   ├── supabase.ts         # supabaseAdmin (sb_secret) & createSignedQuotePhotoUrls()
│   │   │   └── cors.ts             # Origin allowlist for Frontend dev/preview/prod
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.ts   # requireAdmin (ES256 JWKS jwtVerify + admin_profiles check)
│   │   │   ├── errorMiddleware.ts  # Centralized AppError, ZodError & MulterError handler (VI)
│   │   │   ├── rateLimitMiddleware.ts # publicApiLimiter & quoteSubmissionLimiter
│   │   │   ├── uploadMiddleware.ts # Multer memory buffers + magic-byte signature guard
│   │   │   └── validateMiddleware.ts # Generic Zod body/query validators
│   │   ├── modules/
│   │   │   ├── health/health.routes.ts       # GET /api/v1/health
│   │   │   ├── catalog/catalog.routes.ts     # GET /api/v1/catalog (4-in-1 bootstrap + 60s SWR cache)
│   │   │   ├── settings/settings.module.ts   # GET /api/v1/settings, PUT /api/v1/admin/settings
│   │   │   ├── services/                     # services.dto.ts, services.repository.ts, services.routes.ts
│   │   │   ├── materials/                    # materials.dto.ts, materials.routes.ts
│   │   │   ├── projects/                     # projects.dto.ts, projects.routes.ts
│   │   │   ├── quotes/                       # quotes.dto.ts, quotes.routes.ts (multipart + private signed URLs)
│   │   │   ├── uploads/uploads.routes.ts     # POST /api/v1/admin/uploads (-> site-media public bucket)
│   │   │   ├── accounts/                     # accounts.dto.ts, accounts.routes.ts (/api/v1/admin/accounts password & Owner CRUD)
│   │   │   └── dashboard/dashboard.routes.ts # GET /api/v1/admin/dashboard/summary
│   │   ├── types/http.ts           # AppError, AuthenticatedAdmin, asyncHandler, sendSuccess (+ pagination meta)
│   │   └── utils/                  # slugifyVi.ts & cache.ts (in-memory TTL cache + instant Admin invalidation)
│   └── tests/
│       └── api.integration.test.ts # Live Supertest + Supabase E2E API test suite
│
└── frontend/                       # Phase 3 COMPLETE (Vite 6 + React 18.3 + TypeScript + Tailwind + R3F)
    ├── index.html                  # Vietnamese lang="vi", Cormorant Garamond + Be Vietnam Pro fonts
    ├── vite.config.ts              # Safe .env.local reader (ONLY public keys), /api proxy & vendor chunks
    ├── tailwind.config.js          # Semantic atelier color & typography mappings
    ├── public/assets/              # 15 verified high-res studio, Before/After & macro material PNGs
    │   ├── hero/atelier-hero-sofa.png
    │   ├── services/               # service-sofa-luxury, service-car-seat, service-executive-chair, service-office-restoration
    │   ├── before-after/           # sofa-before/after, chair-before/after, carseat-before/after
    │   └── materials/              # macro-cowhide-cognac, macro-nappa-microfiber, macro-velvet-charcoal, macro-woven-linen
    └── src/
        ├── App.tsx                 # BrowserRouter (/ CustomerHomePage, /admin/* Admin Portal)
        ├── pages/
        │   └── CustomerHomePage.tsx     # Orchestrates catalog state, 3D selection & Quote prefill
        ├── components/
        │   ├── layout/             # Navbar.tsx, Footer.tsx
        │   ├── common/             # BeforeAfterSlider.tsx (pointer + keyboard accessible drag slider)
        │   └── conversion/         # FloatingContactDock.tsx (Desktop dock + Mobile sticky Call/Zalo bar)
        ├── features/
        │   ├── home/               # HeroAtelier.tsx, TrustAndWorkflowSection.tsx
        │   ├── services/           # ServicesShowcase.tsx (+ Service Detail & Pricing Modal)
        │   ├── materials/          # MaterialExplorerSection.tsx + macroDyeEngine.ts (OKLab macro dye + 2.25x Loupe)
        │   ├── portfolio/          # BeforeAfterSection.tsx, PortfolioGallerySection.tsx
        │   ├── quote/              # QuoteBookingSection.tsx (Multipart photo dropzone + 3D snapshot prefill)
        │   └── admin/              # Phase 5 COMPLETE — Lazy-loaded Protected Admin CRM/CMS (/admin)
        │       ├── AdminPortal.tsx        # Supabase Auth listener, ES256 role verification & 7-tab shell
        │       ├── AdminLoginCard.tsx     # Vietnamese workshop login form
        │       ├── AdminOverviewTab.tsx   # Real-time KPI cards & recent leads table
        │       ├── AdminQuotesTab.tsx     # Master-detail CRM, signed private photos, status & quote VND
        │       ├── AdminServicesTab.tsx   # Services CRUD + Supabase Storage cover upload
        │       ├── AdminProjectsTab.tsx   # Portfolio CRUD + Before/After Storage upload & flags
        │       ├── AdminMaterialsTab.tsx  # Materials CRUD + PBR roughness/clearcoat/sheen sliders
        │       ├── AdminSettingsTab.tsx   # Singleton brand, hotlines, Zalo & hero content editor
        │       └── AdminAccountsTab.tsx   # Personal password change + Owner admin/staff account CRUD
        ├── three/                  # Phase 4 COMPLETE — Lazy-loaded WebGL 3D PBR Customizer
        │   ├── AtelierShowcaseSection.tsx     # Outer section shell, model tabs & swatch HUD
        │   ├── AtelierCanvas.tsx              # R3F <Canvas>, GPU Lightformer PMREM, OrbitControls & Hotspots
        │   ├── materials/
        │   │   └── pbrTextureFactory.ts       # Procedural normal/roughness DataTextures (cowhide/microfiber/velvet/woven/walnut)
        │   └── models/
        │       ├── PipedPerimeter.tsx         # Cylindrical perimeter welt-cord seam loops
        │       ├── LuxurySofaModel.tsx        # L-sectional sofa, piped welt seams, bolster pillows, walnut/brass legs
        │       ├── ExecutiveChairModel.tsx    # 5-star walnut/brass base, tufted back, padded wood armrests
        │       └── CarSeatModel.tsx           # Contoured bucket bolsters, quilted center ribs, brass headrest grommets
        ├── services/
        │   ├── supabaseClient.ts   # Browser Supabase Auth client (sb_publishable)
        │   └── apiClient.ts        # Typed publicApi & adminApi HTTP client
        ├── hooks/useCatalogData.ts # Parallel catalog loader with seamless offline fallback
        ├── data/fallbackCatalog.ts # Curated Vietnamese fallback dataset
        ├── types/domain.ts         # End-to-end TypeScript domain contracts
        ├── utils/                  # format.ts & imageCompressor.ts (client-side WebP compression < 350KB)
        ├── styles/                 # tokens.css (6 semantic hex tokens) & index.css (stitched borders, focus rings)
        └── test/                   # setup.ts, customerPortal.test.tsx, threeEngine.test.tsx, adminPortal.test.tsx
    └── e2e/
        └── run_e2e_qa.mjs          # Phase 6 COMPLETE — Full-stack Chrome WebGL + Admin CRM Playwright E2E runner
```

---

## 3. Environment & Security Architecture

All credentials live in `d:\sofa\.env.local`:

| Variable | Consumer | Exposure Rule | Purpose |
| :--- | :--- | :--- | :--- |
| `SUPABASE_URL` | Frontend & Backend | Public-safe | Base URL for Supabase Auth, REST & Storage |
| `SUPABASE_PUBLISHABLE_KEY` | Frontend & Backend | Public-safe (`sb_publishable_...`) | Browser Supabase Auth sign-in & RLS-scoped reads |
| `SUPABASE_SECRET_KEY` | **Backend & CLI ONLY** | **SERVER SECRET (`sb_secret_...`)** | Bypasses RLS in Express API & manages Storage/Admin |
| `SUPABASE_JWKS_URL` | Backend `authMiddleware` | Public JWKS endpoint | Local `ES256` JWT signature verification via `jose` |
| `DATABASE_URL` | Backend (optional pool) | **SERVER SECRET (`:6543`)** | Transaction-mode PostgreSQL pooler |
| `DIRECT_URL` | `supabase/scripts/*` | **SERVER SECRET (`:5432`)** | Session-mode PostgreSQL pooler for DDL migrations |
| `ADMIN_INITIAL_EMAIL` / `PASSWORD` | `migrate_and_seed.mjs` | **SERVER SECRET** | Provisions Mr. Thuận's initial `/admin` owner account |

> **Critical Supabase Key Gotcha:** `sb_publishable_...` and `sb_secret_...` are Supabase's modern opaque keys (not legacy `eyJ...` JWTs). Supabase automatically blocks `sb_secret_...` if sent from a browser User-Agent (`401 Unauthorized`). Never expose `SUPABASE_SECRET_KEY` via `VITE_*` variables.

---

## 4. Database Schema & Storage Contracts

### PostgreSQL Tables (`public` schema — RLS Enabled on ALL 6 Tables)

1. **`admin_profiles`** (`id` PK -> `auth.users.id`, `email`, `full_name`, `role` IN `owner|admin|staff`, `is_active`)
   - Verified by SQL function `public.is_active_admin()` and backend `authMiddleware.ts`.
2. **`site_settings`** (Singleton `id = 1`: `brand_name`, `owner_name`, `hotlines` JSONB, `service_areas` JSONB, `hero_content` JSONB, `warranty_badges` JSONB, `workflow_steps` JSONB, `seo_meta` JSONB)
3. **`service_categories`** (`id`, `slug` UK, `title_vi`, `subtitle_vi`, `summary_vi`, `description_vi`, `highlights` JSONB, `pricing_tiers` JSONB, `price_from_vnd`, `warranty_months`, `turnaround_days`, `cover_image_url`, `model_3d_preset`, `display_order`, `is_active`)
4. **`materials`** (`id`, `code` UK, `name_vi`, `category` IN `cowhide_leather|microfiber_leather|luxury_fabric|velvet`, `origin_vi`, `color_name_vi`, `color_hex`, `swatch_image_url`, `pbr_config` JSONB, `swatches_json` JSONB, `specs_json` JSONB, `warranty_months`, `price_tier`, `in_stock`)
5. **`portfolio_projects`** (`id`, `slug` UK, `title_vi`, `client_area_vi`, `service_category_id` FK, `material_id` FK, `style`, `summary_vi`, `craftsman_notes_vi`, `restoration_work` JSONB, `before_image_url`, `after_image_url`, `is_before_after_featured`, `enable_3d_preview`, `model_3d_config` JSONB, `is_published`)
6. **`quote_requests`** (`id`, `lead_code` UK auto-generated `BG-YYYY-XXXX` via `trg_quote_requests_lead_code`, `customer_name`, `phone`, `zalo_phone`, `address_area`, `service_category_id` FK, `preferred_material_id` FK, `preferred_color_hex`, `customer_notes`, `photo_paths` TEXT[], `customizer_snapshot` JSONB, `source`, `status` IN `new|contacted|quoted|in_progress|completed|cancelled`, `estimated_quote_vnd`, `admin_notes`)

### Supabase Storage Buckets

| Bucket ID | Visibility | Max File Size | Allowed MIME Types | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `site-media` | **Public** | 15 MB | `jpeg`, `png`, `webp`, `avif`, `gltf-binary` | Service covers, Before/After pairs, macro swatches, optional `.glb` models |
| `quote-uploads` | **Private** | 10 MB | `jpeg`, `png`, `webp` | Customer-uploaded chair/sofa photos; viewed in `/admin` via short-lived signed URLs |

---

## 5. "Where to Fix What" Troubleshooting Matrix

| Feature / Symptom | Layer | Exact File(s) & Functions to Inspect |
| :--- | :--- | :--- |
| **Database table missing, constraint failure, or `lead_code` not auto-generating** | Supabase SQL | `d:\sofa\supabase\migrations\001_initial_schema.sql` (`generate_quote_lead_code`, table definitions) -> re-run `npm run db:setup` |
| **Public user gets empty catalog, anon user sees `quote_requests`, OR `infinite recursion` on `admin_profiles` (RLS bug)** | Supabase RLS | `d:\sofa\supabase\migrations\002_rls_and_storage_policies.sql` (`public.is_active_admin()` & `public.is_owner_admin()` `SECURITY DEFINER` helpers, `CREATE POLICY` blocks) |
| **Storage upload fails with MIME / size error or missing bucket** | Supabase Storage | `d:\sofa\supabase\scripts\migrate_and_seed.mjs` (`bucketsToEnsure`) & `002_rls_and_storage_policies.sql` (`storage.buckets`) |
| **Admin user cannot log in or loses `owner` role** | Auth & Seed | `d:\sofa\.env.local` (`ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD`) + `d:\sofa\supabase\scripts\migrate_and_seed.mjs` (`admin_profiles` upsert) |
| **Backend fails to boot (`Cấu hình .env.local không hợp lệ`)** | Backend Config | `d:\sofa\backend\src\config\env.ts` (`envSchema`) & `d:\sofa\.env.local` |
| **CORS blocked between Vite (`:5173`), Vercel (`*.vercel.app`), and Express (`:4000` / `/api`)** | Backend CORS | `d:\sofa\backend\src\config\cors.ts` (`corsOptions` dynamic same-host & Vercel origin check) |
| **Vercel `/api/v1/*` routing or `/admin` SPA refresh `404`** | Vercel Edge / Serverless | `d:\sofa\vercel.json` (`rewrites`, `functions.includeFiles`) & `d:\sofa\api\index.js` |
| **Admin API returns `401 TOKEN_EXPIRED_OR_INVALID` or `403 FORBIDDEN_ADMIN_ONLY`** | Backend Auth | `d:\sofa\backend\src\middlewares\authMiddleware.ts` (`requireAdmin`, `SUPABASE_JWKS_URL` ES256 check, `admin_profiles.is_active`) |
| **Customer Quote upload fails (`INVALID_IMAGE_TYPE` / `INVALID_FILE_SIGNATURE` / `LIMIT_FILE_SIZE`)** | Backend Upload & Quotes | `d:\sofa\backend\src\middlewares\uploadMiddleware.ts` (`uploadQuotePhotos`, `detectSafeExtension`) & `src\modules\quotes\quotes.routes.ts` (`uploadCustomerChairPhotos`) |
| **Customerchair photos broken in `/admin` or slow N+1 Signed URL generation** | Backend Storage | `d:\sofa\backend\src\config\supabase.ts` (`hydrateBatchQuoteSignedUrls`, 45m signed URL cache) & `src\modules\quotes\quotes.routes.ts` |
| **Public catalog stale after Admin save, or slow initial homepage load** | Backend Cache & Bootstrap | `d:\sofa\backend\src\utils\cache.ts` (`invalidateCatalogCache`) & `d:\sofa\backend\src\modules\catalog\catalog.routes.ts` (`GET /api/v1/catalog`) |
| **Large phone photo upload slow or `413` on Vercel** | Frontend Upload Optimizer | `d:\sofa\frontend\src\utils\imageCompressor.ts` (`compressImageForUpload`) |
| **Admin CRUD validation error (`400 VALIDATION_ERROR`) on Services, Materials, Projects, or Settings** | Backend DTOs | `src\modules\services\services.dto.ts`, `src\modules\materials\materials.dto.ts`, `src\modules\projects\projects.dto.ts`, `src\modules\settings\settings.module.ts` |
| **Admin media upload (`.png`/`.jpg`/`.webp`/`.glb`) fails** | Backend Admin Uploads | `d:\sofa\backend\src\modules\uploads\uploads.routes.ts` (`adminUploadsRouter`) |
| **Vietnamese slug has unexpected characters** | Backend Utils | `d:\sofa\backend\src\utils\slugifyVi.ts` (`slugifyVi`) |
| **Colors, Tailwind `/opacity` modifiers, contrast, Vietnamese heading diacritic clipping, custom selects, or `.atelier-panel` / `.stitched-border`** | Frontend Styles | `d:\sofa\frontend\src\styles\tokens.css` (RGB channels `--*-rgb`), `d:\sofa\frontend\tailwind.config.js` (`rgb(var(--*-rgb) / <alpha-value>)`), & `d:\sofa\frontend\src\styles\index.css` |
| **Hero copy, stats bar, or integrated bottom swatch tray** | Frontend Hero | `d:\sofa\frontend\src\features\home\HeroAtelier.tsx` |
| **Mr. Thuận bio, 4 trust badges, or 01–04 restoration workflow** | Frontend Trust | `d:\sofa\frontend\src\features\home\TrustAndWorkflowSection.tsx` |
| **Service cards, pricing modal, or turnaround/warranty badges** | Frontend Services | `d:\sofa\frontend\src\features\services\ServicesShowcase.tsx` |
| **Before/After drag handle stuck, touch drag, or keyboard arrow slider** | Frontend Comparison | `d:\sofa\frontend\src\components\common\BeforeAfterSlider.tsx` & `src\features\portfolio\BeforeAfterSection.tsx` |
| **Material category filter, mobile horizontal collection snap strip, OKLab dyed macro color simulation, tap/hover 2.25x Macro Loupe zoom** | Frontend Materials | `d:\sofa\frontend\src\features\materials\MaterialExplorerSection.tsx` & `src\features\materials\macroDyeEngine.ts` (`generateDyedMacroPreview`) |
| **Completed project filters (chair type, material, style) or detail modal** | Frontend Portfolio | `d:\sofa\frontend\src\features\portfolio\PortfolioGallerySection.tsx` |
| **Quote form validation, multi-photo upload preview, 3D snapshot badge, or BG-YYYY-XXXX receipt** | Frontend Quote Form | `d:\sofa\frontend\src\features\quote\QuoteBookingSection.tsx` & `src\services\apiClient.ts` (`publicApi.submitQuote`) |
| **Sticky Call / Zalo hotlines (`0985.648.122` / `0974.173.066`) proportional mobile bar or desktop dock** | Frontend Conversion | `d:\sofa\frontend\src\components\conversion\FloatingContactDock.tsx` & `src\utils\format.ts` |
| **3D Canvas blank/fallback, 3-tier header/footer studio bars, aspect-aware portrait camera framing, or crisp hotspot pins/callout** | Frontend 3D Stage | `d:\sofa\frontend\src\three\AtelierCanvas.tsx` (`detectWebGlSupport`, `CameraController` `distanceScale`, `HOTSPOTS_BY_PRESET`) & `AtelierShowcaseSection.tsx` |
| **Leather pebble grain, velvet grazing sheen, or woven fabric normal/roughness look wrong** | Frontend 3D PBR | `d:\sofa\frontend\src\three\materials\pbrTextureFactory.ts` (`cowhideHeight`, `getProceduralPbrMaps`, `buildUpholsteryPhysicalProps`) |
| **3D Sofa, Executive Chair, or Car Seat cushion proportions / contrast piping seam color** | Frontend 3D Models | `d:\sofa\frontend\src\three\models\LuxurySofaModel.tsx`, `ExecutiveChairModel.tsx`, `CarSeatModel.tsx` |
| **Admin login loop, session drop, or `403` role rejection on `/admin`** | Admin Auth Shell | `d:\sofa\frontend\src\features\admin\AdminPortal.tsx` (`loadDashboardSummary`), `AdminLoginCard.tsx`, & `backend/src/middlewares/authMiddleware.ts` |
| **Admin Quote status update, VND quote estimate, or private customer photo preview** | Admin CRM | `d:\sofa\frontend\src\features\admin\AdminQuotesTab.tsx` & `src\services\apiClient.ts` (`adminApi.listQuotes`, `adminApi.updateQuote`) |
| **Admin Services / Portfolio Before-After / Materials PBR / Site Settings CRUD or Storage upload** | Admin CMS | `AdminServicesTab.tsx`, `AdminProjectsTab.tsx`, `AdminMaterialsTab.tsx`, `AdminSettingsTab.tsx` & `adminApi.uploadMedia` |
| **Admin password change (`INVALID_CURRENT_PASSWORD`) or creating/locking/resetting secondary admin accounts (`FORBIDDEN_OWNER_ONLY`)** | Admin Accounts & Security | `d:\sofa\backend\src\modules\accounts\accounts.routes.ts` (`adminAccountsRouter`, `requireOwner`), `d:\sofa\frontend\src\features\admin\AdminAccountsTab.tsx`, & `adminApi.changeMyPassword` / `adminApi.createAccount` |


---

## 6. Local Development, Build & QA Commands

Run from `d:\sofa` (if PowerShell hasn't reloaded User `PATH`, prepend `$env:PATH = "C:\Users\Admin\.local\nodejs;$env:PATH"`):

```powershell
# 1. Apply/verify database schema, RLS policies, Storage buckets & seed data
npm run db:setup
npm run db:verify

# 2. Start Backend API (:4000) and Frontend Vite (:5173) in two terminals
npm run dev:backend
npm run dev:frontend

# 3. Run full Typecheck, Production Builds & Automated Test Suites
npm run build
npm test

# 4. Run Full-Stack Live Chrome E2E Verification (with Backend + Frontend running)
npm run test:e2e
```
