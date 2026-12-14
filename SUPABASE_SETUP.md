# Supabase setup for real orders and owner sales

The sales dashboard reads persisted orders from Supabase. It does not use sample sales. Revenue is counted only after the owner marks an order as paid.

## 1. Create the Supabase project

Create a Supabase project, then open its SQL Editor and run these migrations in order:

1. `supabase/migrations/202612030001_create_orders.sql`
2. `supabase/migrations/202612040001_create_analytics_views.sql`
3. `supabase/migrations/202612040002_add_item_sales_rankings.sql`
4. `supabase/migrations/202612080001_create_menu_items_catalog.sql`
5. `supabase/migrations/202612130001_add_guest_customer_id.sql`

The migrations create the order and menu catalog tables, indexes, row-level security, a sales summary function, two Power BI-ready aggregate views (`analytics_daily_orders`, `analytics_daily_items`), and a period-aware SQL ranking function for best- and lowest-selling items. The guest-ID migration adds a nullable UUID column and lookup index to `orders`; new checkouts reuse a pseudonymous ID stored in that browser, while historical orders remain valid with no ID. This ID is not an account or authentication credential. Clearing browser storage or ordering from another device creates a different ID. The Power BI views intentionally exclude guest IDs, customer phone numbers, addresses, notes, order IDs, and customizations. Direct browser access to order records and menu catalog storage is denied; the Express server uses the server-only service-role key. The catalog migration initializes the default catalog on first API access, then preserves owner edits in Supabase.

## 2. Create the owner account

In Supabase Authentication, enable email/password sign-in and disable public sign-ups. Create and confirm the owner's account from the Supabase dashboard. Use this same email for `OWNER_EMAIL` in `backend/.env`.

To enable the owner-only Google button, configure Google as an OAuth provider in **Supabase → Authentication → Sign In / Providers → Google**. Create a Web OAuth client in Google Cloud Console and add the Supabase callback URL shown on that provider's setup page (usually `https://<project-ref>.supabase.co/auth/v1/callback`) to the Google client's authorized redirect URIs. Enter the Google client ID and secret in Supabase; never put the secret in this app or its `.env` file.

In **Supabase → Authentication → URL Configuration**, set the Site URL to the deployed site origin and add the exact owner-page redirects to the Redirect URLs allowlist: `http://localhost:5173/owner`, `http://localhost:5173/owner/dashboard`, and `http://localhost:5173/owner/analytics`, plus the matching production URLs. Google sign-in must use the same already-created owner account whose email exactly matches `OWNER_EMAIL`; the backend continues to reject every other account. Public sign-ups should remain disabled.

## 3. Configure local environment files

Copy `.env.example` to `.env` in the project root, and `backend/.env.example` to `backend/.env`.

- Root `.env`: set `VITE_SUPABASE_URL`, the Supabase publishable/anon key, `VITE_API_URL`, and the cafe's confirmed `VITE_WHATSAPP_NUMBER` (`01126025499`). Local Egyptian numbers are normalized to international `wa.me` format by the WhatsApp helper. The WhatsApp destination always comes from this cafe number; the customer's phone remains in the order message.
- `backend/.env`: set `SUPABASE_URL`, the matching `OWNER_EMAIL`, and `SUPABASE_SERVICE_ROLE_KEY`.

Never put the service-role key in a `VITE_` variable, commit it, or share it in chat. Keep `.env` files private.

If the site says **“Supabase project keys are not configured yet”**, the root `.env` still has placeholder or missing `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` values. If owner sign-in or order storage is not configured, check `backend/.env` for the matching `SUPABASE_URL`, the server-only `SUPABASE_SERVICE_ROLE_KEY`, and the exact owner email in `OWNER_EMAIL`. Copy both example files, replace placeholders locally, then restart `npm run dev:all` so Vite and the backend reload their environment. Use the Supabase publishable/anon key in the root file; never place the service-role key in the frontend file.

## 4. Run the application

Start the backend from `backend/` with `npm run dev`; start Vite from the project root with `npm run dev`. Open `/owner/dashboard` or `/owner/analytics` and sign in with the confirmed owner account. Analytics is served by the owner-authenticated `/api/analytics?days=7|30|90` endpoint.

Orders are saved when the guest submits checkout, before WhatsApp opens. The WhatsApp message still requires the guest to press Send. The owner must verify receipt/payment and update the order in the dashboard. Only orders marked Paid contribute to confirmed revenue.

Without valid Supabase keys and the migration, checkout intentionally reports that order storage is unavailable and does not create a fake local sale.

If the first four migrations have already been applied to an existing project, run only `supabase/migrations/202612130001_add_guest_customer_id.sql` in the Supabase SQL Editor. The migration is safe to rerun. New orders will then store the browser-scoped ID; older rows are not modified and keep a `NULL` ID.

## Power BI connection

Connect Power BI Desktop to the Supabase PostgreSQL database using its database host, port, database name, and SSL settings from Supabase **Project Settings → Database → Connection string**. Keep SSL certificate validation enabled. Supabase's CA certificate is available under **Database Settings → SSL Configuration**.

This project already has a `powerbi_reader` role with SELECT access only to the aggregate views. Its original generated password was not saved successfully in Power BI, so set a new unique password in Supabase SQL Editor and store the same value in the Power BI connection credentials (never in this app or a `VITE_` variable):

```sql
alter role powerbi_reader with login password 'replace-with-a-strong-unique-password';
```

Use Power BI's PostgreSQL connector in **DirectQuery** mode for changes to appear when report visuals are queried, or **Import** mode with scheduled refresh for periodic updates. The current saved Power BI report is an imported snapshot. The website Analytics page refreshes automatically every 30 seconds while open. If Power BI Service rejects Supabase's CA certificate during cloud refresh, configure an always-on on-premises data gateway with the Supabase CA certificate installed, or connect through a trusted intermediate store; do not disable certificate validation. Power BI Service may not natively trust Supabase's CA during cloud refresh. The views are grouped at day/fulfillment and day/item levels and exclude customer PII. Build date slicers on `order_date`, cards from `paid_revenue` and `order_count`, daily revenue by `order_date`, and item quantity charts by `item_name` and `quantity_sold`. The read-only role has no access to the underlying `orders` table.
