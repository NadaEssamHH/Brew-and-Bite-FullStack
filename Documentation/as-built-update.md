# Brew & Bite — As-Built Update

**Purpose:** the BRD, PRD, and backlog describe the original plan and the client's requirements. This document records what was actually built, what the team added on top, and which open questions have since been answered. The original documents are intentionally left as the baseline.

**How to read it:** items marked *Extension* were added by the team and were **not** requested by the (simulated) client.

## 1. Planned vs. built

| Area | In the original docs | As built |
|---|---|---|
| Stack | React + Vite; Node.js backend "next"; mock data | React 19, TypeScript, Vite, Tailwind v4, Framer Motion; Node.js + Express API; Supabase |
| Menu data | `src/data/menuData.ts` (mock) | `menu_items_catalog` table; owner edits are persisted |
| Order hand-off | WhatsApp `wa.me` message only (PD-01) | Order **saved to the database first**, then WhatsApp opens. Fixes RISK-01 (lost orders) |
| Guest identity | Guest checkout; no account (FR-13, FR-20) | A random browser-scoped UUID groups repeat orders from the same browser. It is pseudonymous, not authentication; clearing browser data or changing devices creates a new ID |
| Owner area | Catalog management only (FR-15–FR-18) | Catalog + sales dashboard + analytics |
| Admin login | Placeholder, method TBD (OQ-12) | Supabase Auth (email/password), owner-only Google sign-in; the API rejects any account other than the configured owner |
| Payment | None; handled outside the system (BRULE-03) | Unchanged. The owner marks orders **Paid** manually; only paid orders count as revenue |
| Languages | English only (OQ-04 open) | English + Arabic with RTL |
| Animation | Not specified | Framer Motion: page transitions, scroll reveals, micro-interactions, respects reduced-motion |
| Home | Hero, counter, craft, location | Adds a Daily Specials section |

## 2. Requirements coverage

| ID | Requirement | Status |
|---|---|---|
| FR-01–FR-05 | Menu browsing, search, filters, item details | Built |
| FR-06, FR-07 | Drink and food customization | Built |
| FR-08, FR-09 | Cart summary and editing | Built |
| FR-10–FR-13 | Checkout (pickup/delivery fields), note, review, guest checkout | Built |
| FR-14, FR-14a | WhatsApp hand-off and confirmation with re-send | Built |
| FR-15–FR-18 | Owner catalog management | Built |
| FR-19, FR-20 | No payment data stored; no customer accounts | Respected |
| NFR-04 | No payment data stored | Respected |
| US-22–US-28 | Home, Contact, shared layout, data model/API, admin login, menu item display, hosting | Built, except hosting/deployment (see 5) |

## 3. Extensions (not in the original requirements)
1. English / Arabic language toggle with RTL layout (`LanguageContext`, `translations.ts`)
2. Animations (Framer Motion in 16 components plus route transitions in `AppRoutes.tsx`)
3. Order persistence in Supabase (`orders` table) with order status (`new`, `received`, `preparing`, `completed`, `cancelled`) and payment status (`unpaid`, `paid`)
4. Owner sales dashboard (`/owner/dashboard`) and analytics (`/owner/analytics`)
5. Privacy-safe analytics views and a best/lowest-seller ranking function for Power BI (no phone numbers, addresses, notes, or order IDs)
6. Menu catalog stored in the database, plus availability and daily-special toggles
7. Favorites saved in the browser (`useFavorites`)
8. Daily Specials section on Home
9. Owner Google sign-in
10. Pseudonymous guest IDs on saved orders (`guest_customer_id`); no registration or customer account is required

## 4. Open questions: updated status

| ID | Question | Status |
|---|---|---|
| OQ-01 / PD-01 | Order hand-off channel | Resolved: WhatsApp (`wa.me`), orders stored first |
| OQ-01a | Business WhatsApp number | Provided through the `VITE_WHATSAPP_NUMBER` environment variable |
| OQ-04 | Bilingual site | Resolved: English + Arabic |
| OQ-12 | Admin authentication | Resolved: Supabase Auth, single owner account |
| OQ-02 | Delivery fee, minimum order, cutoff | **Still open.** Placeholders `DELIVERY_FEE` and `TAX_RATE` stay at zero until the owner confirms |
| OQ-03 | Cancellation / refund policy | Still open (orders can be set to *cancelled* by the owner) |
| OQ-05 | Accessibility standard | Still open; contrast, alt text, and reduced motion are applied |
| OQ-06 | Hosting and domain | Still open |
| OQ-07 | Budget and launch date | Still open |
| OQ-09 | SEO / analytics | Owner sales analytics built; public-site SEO and analytics not done |
| OQ-13 | Home design variant | Resolved: the Stitch landing design |
| Currency | Shop currency | `EGP` set as a placeholder in `businessConfig.ts`; confirm with the owner |

## 5. Not built yet
- Table picker for pickup (the table number is still typed)
- Shared table cart, real-time sync, bill splitting
- Customer-facing order tracking
- Installable app: `public/manifest.json` is still the Create React App default and there is no service worker, so the app is **not** a PWA yet
- Automated tests (no test files in the repository)
- Deployment: no live URL yet
- React Native app

## 6. Architecture notes
**Frontend routes:** `/`, `/menu`, `/product/:id`, `/cart`, `/checkout`, `/confirmation`, `/about`, `/location`, `/owner`, `/owner/dashboard`, `/owner/analytics`.

**API (Express, port 5174, proxied from Vite at `/api`):**
- `GET /api/menu-items`, `GET /api/menu-items/:id` (public)
- `GET /api/menu-items/owner`, `POST`, `PUT /:id`, `PATCH /:id/availability`, `PATCH /:id/special`, `DELETE /:id` (owner only)
- `POST /api/orders` (public); `GET /api/orders`, `GET /:id`, `PATCH /:id` (owner only)
- `GET /api/analytics?days=7|30|90` (owner only)

**Database:** tables `orders` and `menu_items_catalog`, two aggregate analytics views, a ranking function, and the nullable `orders.guest_customer_id` UUID column. The guest-ID column and index are added by `202612130001_add_guest_customer_id.sql`; apply it after the original four migrations. Existing orders remain valid with a `NULL` guest ID. Analytics and Power BI aggregate views do not include guest IDs or customer contact details. Row-level security blocks direct browser access; the server uses the service-role key.

**Environment variables (names only):** frontend `VITE_WHATSAPP_NUMBER`, `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; backend `PORT`, `NODE_ENV`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OWNER_EMAIL`, `DELIVERY_FEE`, `TAX_RATE`.

## 7. Known follow-ups
- Set `CORS_ORIGIN` to the real site origin before deployment (the default is `*`).
- Remove Create React App leftovers from `package.json` (`eslintConfig`, `web-vitals`) and the temporary `brew-home-story/` folder from the repository root.
- Add `dist/` to the root `.gitignore`.
- Replace the CRA default `manifest.json` (or add a real PWA setup).
- Replace placeholder copy (farm names, percentages, addresses) with owner-approved text.
