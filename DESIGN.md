---
name: HQVN — Hoa Quyen Law Firm LLC Design System
colors:
  primary: '#0F2144'
  on-primary: '#FFFFFF'
  primary-container: '#07192E'
  on-primary-container: '#E2E8F0'
  secondary: '#B45309'
  on-secondary: '#FFFFFF'
  secondary-container: '#FEF3C7'
  on-secondary-container: '#78350F'
  tertiary: '#059669'
  on-tertiary: '#FFFFFF'
  tertiary-container: '#ECFDF5'
  on-tertiary-container: '#065F46'
  background: '#FFFFFF'
  on-background: '#1E293B'
  surface: '#FFFFFF'
  surface-bright: '#FAF9F6'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#F5F5F7'
  surface-container: '#EFEFF3'
  surface-container-high: '#E8F1F7'
  surface-container-highest: '#ECF1F8'
  on-surface: '#0F2144'
  on-surface-variant: '#475569'
  outline: '#CBD5E1'
  outline-variant: '#E2E8F0'
  error: '#DC2626'
  on-error: '#FFFFFF'
  error-container: '#FEF2F2'
  on-error-container: '#B91C1C'
  zalo: '#0068FF'
  dark-background: '#0B1324'
  dark-surface: '#0F172A'
  dark-surface-elevated: '#132038'
  dark-surface-card: '#16223A'
  dark-surface-info: '#14233C'
  dark-primary: '#2F649B'
  dark-link: '#7EB0E6'
  dark-on-surface: '#F8FAFC'
typography:
  display-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Be Vietnam Pro
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.015em
  editorial-serif:
    fontFamily: Lora
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  body-base:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: '0'
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: '0'
  label-caps:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.18em
  index-num:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: '0'
    fontVariantNumeric: tabular-nums
rounded:
  none: 0px
  sm: 0.5rem
  md: 0.75rem
  lg: 1rem
  block: 22px
  glass: 28px
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  section-y-mobile: 48px
  section-y-desktop: 96px
---

# Design System: HQVN — Công ty Luật TNHH Hoà Quyên (Hoa Quyen Law Firm LLC)

## 1. Visual Theme & Atmosphere

An authoritative, tranquil Vietnamese civil litigation aesthetic that pairs classical legal gravitas (inspired by Cravath and YKVN editorial discipline) with clean Apple-inspired spatial clarity and automatic OS Light/Dark adaptation (`darkMode: 'media'` in [`tailwind.config.js`](./tailwind.config.js)). Both Core Practice Areas and Fee Overview adopt frosted Liquid Glass cards over soft luminous gradients (`#ECF1F8` → `#E6EEF7` in Light Mode; `#0B1324` → `#0F1B33` → `#0C1629` in Dark Mode), separated by Warm Ivory FAQ/intake headers, deep `#07192E` office directories, and an Apple `#F5F5F7` / Midnight Navy `/quan-tri` CRM workspace.

Whitespace is deliberate and generous (`64px`–`96px` vertical section rhythm on desktop, `48px` compact vertical rhythm on mobile). All surfaces maintain high legibility across Light and automatic Dark themes, excluding only the PDPL Consent Letter canvas viewer (`data-preserve-light="true"`) which preserves white legal document paper.

---

## 2. Color Palette & Roles

### Primary Foundation (Light Mode)
- **Deep Judicial Navy (`#0F2144`)** — Signature authority ink, section display headings, primary button fills, sticky top ribbon, and active filter pills. Hover darkens to `#162A56` / `#183161`.
- **Midnight Sanctuary (`#07192E`)** — Deep editorial left column of the Office Location split module ([`src/components/LocationSection.jsx`](./src/components/LocationSection.jsx)).
- **Pure Canvas (`#FFFFFF`)** — Primary page ground, Apple Fee Schedule cards, Navbar frosted strip (`bg-white/95`), Workflow Timeline section, Location map frame, and Footer.
- **Apple Mist (`#F5F5F7`)** — Ground behind the 20-item Fee Schedule grid ([`src/components/FeeSchedulePage.jsx`](./src/components/FeeSchedulePage.jsx)) and the `/quan-tri` CRM workspace ([`src/components/crm/CrmWorkspace.jsx`](./src/components/crm/CrmWorkspace.jsx)).
- **Editorial Warm Ivory (`#FAF9F6`)** — Full-bleed Hero atmospheric veils ([`src/components/Hero.jsx`](./src/components/Hero.jsx)), subpage editorial headers ([`FeeSchedulePage.jsx`](./src/components/FeeSchedulePage.jsx), [`ContactPage.jsx`](./src/components/ContactPage.jsx)), and FAQ band ([`FaqSection.jsx`](./src/components/FaqSection.jsx)).
- **Timeline Stone (`#EFEFF3`)** — Soft speech-bubble step cards inside the 5-stage [`CaseWorkflowTimeline.jsx`](./src/components/CaseWorkflowTimeline.jsx).
- **Ice Blue Wash (`#E8F1F7`)** — Secondary panel on [`LawyerBioPage.jsx`](./src/components/LawyerBioPage.jsx) highlighting consultation focus areas.
- **Liquid Glass Luminous Mesh (`#ECF1F8` → `#F6F8FC` → `#E6EEF7`)** — Backdrop gradient behind the frosted white glass Practice Area cards ([`Services.jsx`](./src/components/Services.jsx)), the 3-tier Fee Overview cards ([`LegalCalculator.jsx`](./src/components/LegalCalculator.jsx)), and the Practice Area hero ([`PracticeAreaPage.jsx`](./src/components/PracticeAreaPage.jsx)).

### Automatic OS Dark Mode (`@media (prefers-color-scheme: dark)` in [`src/index.css`](./src/index.css))
- **Midnight Ground (`#0B1324`) & Deep Slate (`#0F172A`)** — Root page background (`body`), Hero night veils, Navbar (`bg-[#0F172A]/95`), Footer, and primary dark cards.
- **Secondary Dark Surfaces (`#111C33`, `#131F36`, `#132038`, `#16223A`, `#14233C`)** — Automated overrides for `#FAF9F6`, `#F8FAFC`/`slate-50`, frosted dark Liquid Glass cards (`bg-[#132038]/75`), Timeline bubbles (`#16223A`), and Bio sidebar (`#14233C`).
- **Dark Accent & Links (`#2F649B` → hover `#3A75B3`, `#7EB0E6`)** — Primary dark CTA fills and interactive navy links, paired with `#F8FAFC` / `#E2E8F0` / `#94A3B8` inks and hairline `rgba(255, 255, 255, 0.12)` dividers.
- **CRM Adaptive Variables (`:root` `--crm-*`)** — Semantic CSS variables switching status inks (`--crm-amber-text`, `--crm-blue-text`, `--crm-indigo-text`, `--crm-green-text`, `--crm-red-text`), surfaces (`--crm-tint-*`), and SVG chart strokes (`--crm-chart-line`, `--crm-source-web`, `--crm-chart-grid`, `--crm-point-stroke`).
- **Emblem Auto-Switch (`BrandEmblem.jsx`)** — Uses `<picture>` media queries switching automatically between `/logo-hqvn-emblem.png`/`.webp` and `/logo-hqvn-emblem-dark.png`/`.webp`.

### Accent & Functional Signals
- **Warm Amber Seal (`#D97706` / `#B45309` / `#F59E0B` / `#FBBF24`)** — `12×12px` `.ykvn-accent-block` square, active `VI / EN` switcher on the dark top ribbon, and category eyebrows on the Fee Schedule.
- **Zalo Signal Blue (`#0068FF`)** — Floating Zalo quick-chat circle and post-submit Zalo handoff CTA ([`FloatingContact.jsx`](./src/components/FloatingContact.jsx), [`ContactPage.jsx`](./src/components/ContactPage.jsx)).
- **Status Colors:** Emerald (`#059669` / `#30D158`) for verified links & Hotline FAB; Crimson (`#DC2626` / `#FF3B30`) for validation & urgent alerts; Amber (`#B45309` / `#FF9F0A`) for pending & duplicate triage.

---

## 3. Typography Rules

### Hierarchy & Weights
The project self-hosts two complementary families in [`src/main.jsx`](./src/main.jsx) and configures them in [`tailwind.config.js`](./tailwind.config.js):
- **`sans` — `Be Vietnam Pro` (`400`, `500`, `600`, `700`, `800`, `italic 400`):** Default UI, navigation, hero headlines, cards, and tabular numerals.
- **`serif` — `Lora` (`400`, `italic 400`, `600`, `700`):** Editorial headings (`LegalCalculator`, `FeeSchedulePage`, `FaqSection`, `PracticeAreaPage`, `LawyerBioPage`, `LegalKnowledgePage`, `LocationSection` cities).
- **`mono` — System UI Monospace (`ui-monospace`, `SFMono-Regular`, ...):** Available via Tailwind `mono`, intentionally unused in CRM and Fee Schedule displays.
- **CRM Font Stack:** [`crmTheme.js`](./src/components/crm/crmTheme.js) uses `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Be Vietnam Pro", system-ui, sans-serif` on `/quan-tri`.

### Rules
- **Display / Section Titles (`H2`):** `24px`–`36px` (`text-2xl sm:text-3xl lg:text-4xl`), `font-bold`, `tracking-tight`, `leading-[1.3]`.
- **Subpage Page Titles (`H1`):** `24px`–`44px`, `font-bold`/`font-extrabold`, `tracking-tight`, `leading-[1.2]`.
- **Section Eyebrows:** `11px`–`12px` (`text-xs`), `font-bold`, `uppercase`, `tracking-[0.2em]` to `tracking-[0.22em]`.
- **Numeric Indices & Fees:** Always use **sans-serif + `tabular-nums`** (e.g. `font-extrabold tracking-tight tabular-nums`) on item numbers (`01`–`20`), fee brackets, KPI counters, and consent reference numbers (`XX/2026/TCT-HCS`). **Never** use `font-mono`, `uppercase`, or `tracking-wider` inside [`src/components/crm/`](./src/components/crm/CrmWorkspace.jsx) or [`AdminPage.jsx`](./src/components/AdminPage.jsx).

---

## 4. Component Stylings

### Hero & Navigation
- **Navbar ([`src/components/Navbar.jsx`](./src/components/Navbar.jsx)):** Sticky frosted header (`bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md`) combining a dark top info ribbon (`#0F2144` / `dark:#070E1B`, `hidden lg:block`) and an `80px` (`h-20`) main bar with the HQVN `BrandEmblem`, `HQVN` / `CÔNG TY LUẬT TNHH HOÀ QUYÊN` lockup, horizontal nav links, mobile `VI / EN` pill, and `44×44px` hamburger drawer.
- **Hero ([`src/components/Hero.jsx`](./src/components/Hero.jsx)):** Full-bleed looping minimalist modern architecture video canvas (`/hero-architecture.mp4` with `/hero-architecture-poster.webp` fallback, paused on `prefers-reduced-motion`) veiled by wide 55% left gradient overlays (`#FAF9F6` in Light Mode; `#0B1324` in Dark Mode), `ykvn-accent-block` eyebrow, two-line display `H1` (`#0F2144` / `#9A4A08` light; `#FFFFFF` / `#F0C16B` dark), and pill CTA pair (`/lien-he` and `/bang-gia`).

### Cards, Interactive Grids & Buttons
- **Liquid Glass Practice Area Cards ([`src/components/Services.jsx`](./src/components/Services.jsx)):** Clickable `<a>` cards routing to `/linh-vuc/:slug` ([`PracticeAreaPage.jsx`](./src/components/PracticeAreaPage.jsx)), wrapping `<article>` (`rounded-[24px] md:rounded-[28px]`, `bg-white/55 hover:bg-white/70 dark:bg-[#132038]/75 dark:hover:bg-[#182947]/85 backdrop-blur-2xl`), specular top sheen, tinted icon box, and bold title (`01`–`06` index and `shortDesc` omitted).
- **Liquid Glass Fee Overview Cards ([`src/components/LegalCalculator.jsx`](./src/components/LegalCalculator.jsx)):** 3-column grid (`rounded-[28px]`) with edge-bleeding `rounded-r-full` frosted price pill (`tabular-nums`), faint SVG watermark top-right, 4 bullet items, and pill CTA pre-filling `sessionStorage` to `/lien-he`.
- **Fee Schedule Grid ([`src/components/FeeSchedulePage.jsx`](./src/components/FeeSchedulePage.jsx)):** Pill category filter + search bar above a 2-column `#F5F5F7` grid of 20 `rounded-[22px]` white cards (`tabular-nums` fee + `"Đăng ký"` pill CTA).
- **Printed Legal Forms Funnel ([`src/components/LegalFormsPage.jsx`](./src/components/LegalFormsPage.jsx), [`src/components/FormPromoCallout.jsx`](./src/components/FormPromoCallout.jsx)):** `/bieu-mau` landing page mirroring `FeeSchedulePage` (`#FAF9F6` editorial header, diacritic-insensitive search + "Hay tìm" quick tags, `#0F2144` / `#9A4A08` category filters, 12 coded physical stationery packs `BM-01`..`BM-12` at `49K–159K`, and watermarked A4/carbon layout preview modal routing 1-way to `https://shopee.vn/haichurong1712`), paired with contextual `FormPromoCallout` banners inside articles & practice areas.
- **Practice Area Detail ([`src/components/PracticeAreaPage.jsx`](./src/components/PracticeAreaPage.jsx)):** Breadcrumb + Liquid Glass atmospheric hero with consult CTA & `/bang-gia` secondary pill, numbered `01`..`N` scope of legal services (`#FAF9F6` / `dark:#111C33`), and 5-card cross-navigation grid (omits related knowledge articles).
- **Editorial Legal & Knowledge Pages ([`LawyerBioPage.jsx`](./src/components/LawyerBioPage.jsx), [`LegalKnowledgePage.jsx`](./src/components/LegalKnowledgePage.jsx), [`LegalPolicyPage.jsx`](./src/components/LegalPolicyPage.jsx)):** Sharp editorial frames (`#E8F1F7` / `dark:#14233C` sidebar), filterable article grid & YKVN-style article reader, and Kirkland-style privacy/terms views with `odd`/`even` structured tables.
- **Floating Actions ([`src/components/FloatingContact.jsx`](./src/components/FloatingContact.jsx)):** Dual `48×48px` circular fixed bottom-right controls (`bg-emerald-600` Hotline + `bg-[#0068FF]` Zalo), visible when `scrollY > 240` or on short pages.

### Forms, PDPL Modal & CRM Workspace
- **Consultation Form ([`src/components/ContactPage.jsx`](./src/components/ContactPage.jsx)):** Centered `#FAF9F6` editorial header + form featuring optional selected-service context banner, **4 visible inputs** (`fullName`, `phone`, optional `email`, `notes`) + hidden honeypot (`botField`), inline flush-left consent checkbox (`#contact-agreement`), and post-submit Zalo handoff with clipboard copy.
- **PDPL Read-Only PDF Consent Modal ([`src/components/PdfConsentModal.jsx`](./src/components/PdfConsentModal.jsx)):** `fixed inset-0 h-dvh bg-slate-950/75` viewer rendering non-selectable high-DPI `<canvas>` pages (`data-preserve-light="true"` preserves white paper in Dark Mode), `HP-PDPL-03/2026` reference overlays, diagonal watermark (`HQVN • HOÀ QUYÊN • CHỈ XEM` / `HQVN • HOA QUYEN • VIEW ONLY`), pinch-to-zoom (`75%`–`250%`), page jump pills, and compact sticky footer CTA.
- **Workflow Timeline ([`src/components/CaseWorkflowTimeline.jsx`](./src/components/CaseWorkflowTimeline.jsx)):** 5-step alternating desktop / left-spine mobile `#EFEFF3` (`dark:#16223A`) cards with CSS border-triangle pointers and shared `IntersectionObserver` scroll-reveal.
- **Admin CRM Console & Mobile Shell (`/quan-tri` — [`AdminPage.jsx`](./src/components/AdminPage.jsx), [`CrmWorkspace.jsx`](./src/components/crm/CrmWorkspace.jsx), [`CrmKpiDashboard.jsx`](./src/components/crm/CrmKpiDashboard.jsx), [`CrmMobileShell.jsx`](./src/components/crm/CrmMobileShell.jsx)):** Apple-inspired `#F5F5F7` (`dark:#0B1324`) workspace featuring desktop sidebar navigation, 3-tier Law Firm KPI Dashboard (executive KPI cards, 7d/30d/90d/all intake trend chart, status funnel, source attribution, urgent alerts, editable `localStorage` targets), Kanban Pipeline, Table, slide-over Inspector, manual lead intake sheet, and an iPhone-optimized mobile shell with `fixed inset-0` viewport lock and pinned bottom 5-tab bar (`Tổng quan`, `Hồ sơ`, `Lịch hẹn`, `Cần chú ý`, `Tài khoản`).
