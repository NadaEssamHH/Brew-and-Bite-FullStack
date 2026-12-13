# ☕ Brew & Bite — Café & Artisan Bakery Online Ordering Platform

> **Order • Enjoy • Repeat.** A mobile-first, bilingual (English / العربية) web app where guests browse the menu, customize items, and send their order to the café via WhatsApp, while the owner manages the menu, orders, and sales from a protected dashboard.

DEPI graduation project. Team Leader: Nada Essam. The client (the café owner, "Karim") is a simulated persona used for requirements practice.

## Links
- **GitHub:** https://github.com/NadaEssamHH/Brew-and-Bite
- **Trello board:** https://trello.com/b/ERK3O9V5/brew-bite-product-backlog
- **UI design (Google Stitch, login required):** https://stitch.withgoogle.com/projects/5173797223567866028
- **Live demo:** _add the deployed link here_

## Features
**Customer**
- Home with hero, today's counter, daily specials, craft story, and location preview
- Menu with categories, search, and dietary / service filters; sold-out items shown as unavailable
- Item customization (milk, extra shot, roast, heating), quantity, cart, and guest checkout (no account)
- Table Pickup (table number) or Instant Delivery (name, phone, address)
- The order is **saved first**, then WhatsApp opens with a prefilled message; the confirmation screen lets the customer re-send it
- Favorites saved on the device, Our Story page, Location & Hours page

**Owner** (protected, owner-only)
- `/owner`: catalog management (add, edit, remove, mark sold out, set daily specials, update prices)
- `/owner/dashboard`: order list, order status, paid / unpaid, confirmed revenue
- `/owner/analytics`: 7 / 30 / 90-day revenue chart, fulfillment split, best and lowest sellers, auto-refresh

**Extras added by the team (beyond the original client requirements)**
English / Arabic with RTL, animations (Framer Motion), real order storage, sales dashboard and analytics, Power BI-ready aggregate views, menu catalog in the database, favorites, daily specials, Google sign-in for the owner.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Framer Motion, lucide-react |
| Backend | Node.js, Express (REST API, owner-only middleware) |
| Data & Auth | Supabase (PostgreSQL, Auth, row-level security) |
| Design & PM | Google Stitch, Trello |

## Project structure
```
src/            React app (components by feature, pages, context, hooks, data, services, lib, types)
backend/src/    Express API (routes, controllers, middleware, db)
supabase/       SQL migrations (orders, menu catalog, analytics views)
Documentation/  BRD, PRD, backlog, interview, design prompts, as-built update
```

## Getting started
1. Install dependencies in the root and in `backend/` (`npm install`).
2. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`, then fill in your own values. **Never commit `.env` files or the Supabase service-role key.**
3. Create the Supabase project and run the migrations. Full steps: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).
4. Start everything with `npm run dev:all` (frontend on port 5173, API on port 5174), or run `npm run dev` in the root and `npm run dev` in `backend/` separately.
5. Quality checks: `npm run build` runs the TypeScript check and the production build.

## Documentation
All documents live in [`/Documentation`](./Documentation):
- [Interview transcript](./Documentation/interview-transcript.md) and [client answers](./Documentation/client-answers.md)
- [BRD](./Documentation/brd.md) and [PRD](./Documentation/prd.md)
- [Product backlog (Excel)](./Documentation/product-backlog.xlsx)
- [Stitch design prompts](./Documentation/stitch-design-prompts.md)
- [Folder structure](./Documentation/brew-bite-folder-structure.md)
- [As-built update](./Documentation/as-built-update.md): what changed between the plan and the build
