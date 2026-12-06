# AGENTS.md — Workspace Engineering & Design Rules (`d:\sofa`)

All AI agents and engineers working inside `d:\sofa` MUST follow these rules strictly.

---

## 1. Mandatory Context & Living Documentation

1. **Read First:** Always inspect [ARCHITECTURE.md](./ARCHITECTURE.md) (especially Section 5: *"Where to Fix What" Troubleshooting Matrix*) before searching blindly across folders.
2. **Keep Docs Alive:** Whenever you add/rename a route, component, 3D model, database column, or Storage bucket, update **both** `ARCHITECTURE.md` and `AGENTS.md` in the same phase before declaring work complete.

---

## 2. Brand, Language & Copywriting Rules

- **100% Vietnamese Customer & Admin UI:** Every visible label, navigation item, button, empty state, validation message, toast notification, and placeholder MUST be written in natural, trustworthy, well-crafted Vietnamese with complete diacritics.
- **Brand Identity:**
  - Brand: **Bọc Lại Ghế Sofa Bình Dương**
  - Master Craftsman: **Mr. Thuận**
  - Hotlines & Zalo (Always keep accurate and clickable): **`0985.648.122`** (`tel:0985648122` / `https://zalo.me/0985648122`) and **`0974.173.066`** (`tel:0974173066` / `https://zalo.me/0974173066`).

---

## 3. UI/UX Design Skill Guardrails (`.agents/skills/`)

Before authoring or modifying UI components, adhere to the installed workspace skills:
- `.agents/skills/frontend-design/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md` (use `node .agents/skills/ui-ux-pro-max/scripts/search.mjs "<query>" --domain <domain>` for local CSV lookups)

### Strict Visual Standards:
1. **Palette Discipline:** Use semantic CSS tokens (`--bg-atelier: #14100E`, `--bg-surface: #211A16`, `--accent-leather: #9E5A34`, `--accent-brass: #C8A46B`, `--ink-ivory: #F3EDE2`, `--ink-muted: #B8ACA0`) — never scatter random raw hex values or default Tailwind indigo/blue/violet SaaS colors.
2. **Typography Discipline:** `Cormorant Garamond` for editorial headings + `Be Vietnam Pro` for body/UI/admin. Verify stacked Vietnamese diacritics (`ẫ`, `ệ`, `ử`, `ố`, `ặ`, `Đ`) never clip (`line-height >= 1.2` on display headings, `>= 1.6` on body copy).
3. **Zero "AI Slop" Patterns:**
   - Do NOT color/italicize a single random word in headlines.
   - Do NOT put ALL-CAPS tracked-out eyebrows above every single heading.
   - Do NOT append `→` arrows to button labels or use emojis as UI icons (use crisp `lucide-react` / custom SVG craftsmanship icons).
   - Do NOT put fade-and-slide-up scroll animations on every block; reserve motion for purposeful tactile interactions (3D turntable, Before/After drag handle, swatch drawer transitions) and always respect `prefers-reduced-motion`.
4. **Accessibility & Mobile Floor:** Minimum `44×44px` touch targets on mobile CTAs/swatches, visible `2px` `--accent-brass` focus-visible rings, and WCAG AA `4.5:1` text contrast.
5. **Material Swatch Honesty (`src/features/materials/`):** When displaying multi-color swatches over a studio macro texture (`MaterialExplorerSection.tsx` + `macroDyeEngine.ts`), always dye the macro grain perceptually in OKLab to match the selected swatch HEX while explicitly badging whether the frame shows the original studio photo or a simulated color dye (with a one-click compare toggle and physical sample consultation note).

---

## 4. Clean Architecture & Security Boundaries

1. **Strict Separation of Concerns:**
   - `d:\sofa\frontend\` — Streamlined progressive-disclosure presentation (`/`), viewport-gated lazy 3D WebGL (`src/three/`), modal-based Admin Portal (`/admin/*` -> `src/features/admin/`, paginated CRM & `AdminAccountsTab.tsx`), client-side image compression (`src/utils/imageCompressor.ts`), and Supabase Auth sign-in (`SUPABASE_PUBLISHABLE_KEY` only).
   - `d:\sofa\backend\` — Business validation (Zod + `validateUuidParam`), unified SWR-cached catalog (`/api/v1/catalog`), paginated Admin CRUD & Owner account provisioning (`/api/v1/admin/accounts`), ES256 JWKS verification, tiered rate limiting, project-scoped CORS, and batch-cached Supabase Storage/DB operations (`SUPABASE_SECRET_KEY`).
   - `d:\sofa\api\index.js` + `d:\sofa\vercel.json` — Serverless bridge deploying both `frontend/dist` and `backend/dist` seamlessly on a single Vercel project.
   - `d:\sofa\supabase\` — Canonical SQL schema migrations, RLS policies, and seed scripts.
2. **Secret Isolation:**
   - **NEVER** expose `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `DIRECT_URL`, or `ADMIN_INITIAL_PASSWORD` in `frontend/` or any `VITE_*` variable.
   - Customer-uploaded furniture photos go into the **private** `quote-uploads` bucket and are served exclusively to authenticated Admins via short-lived signed URLs (`createSignedQuotePhotoUrls`).
3. **Backend API Envelope & Testing Discipline:**
   - All `d:\sofa\backend` endpoints return `{ success: true, data }` on success and `{ success: false, error: { code, message, details? } }` on error (with clear Vietnamese user-facing messages).
   - Relative TypeScript imports inside `backend/` MUST use `.js` extensions (`NodeNext` ESM resolution) so `tsc`, `tsx`, and `vitest` stay 100% aligned.
   - Run `npm --prefix backend run typecheck && npm --prefix backend run build && npm --prefix backend test` after any backend change.
4. **Runtime Note (Windows PowerShell 5.1):**
   - Official Node.js v22 LTS is installed at `C:\Users\Admin\.local\nodejs` (and added to User `PATH`). If a fresh subshell hasn't reloaded User `PATH`, prepend `$env:PATH = "C:\Users\Admin\.local\nodejs;$env:PATH"`.
