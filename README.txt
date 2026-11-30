eYuMi Supabase storefront + customer receipts

RECEIPT SETUP (do this before deploying this bundle)
1. Open your existing Supabase project and SQL Editor.
2. Open receipt-migration.sql from this folder.
3. Copy the complete SQL into a new SQL Editor query and click Run once.
4. Wait for Success. This migration adds a private receipt table, automatically creates a receipt when an order is inserted, backfills existing orders, and adds a token-protected receipt lookup. It does not replace your existing order/payment RPC.

NETLIFY DEPLOY
1. Extract this ZIP.
2. Open your EXISTING eYuMi Netlify site, not a new site.
3. Deploy the extracted eYuMi-clickable-store folder (the folder containing index.html) using the manual deploy area.

CUSTOMER RECEIPTS
- After an order is saved, the customer sees a receipt number, order number, customer details, items, total, payment method and current order status.
- Print / Save as PDF uses the browser print dialog.
- The My Account button opens receipts saved on that device; the customer token is used to retrieve the matching receipt securely.
- Receipt access does not grant anonymous SELECT access to public.orders.
- The receipt confirms order details, not payment settlement. Cash on delivery is not marked collected; mobile-money/bank payment must be verified separately.

The Supabase publishable key in supabase-config.js is intended for browser use. Never put a service_role or secret key in this website.
