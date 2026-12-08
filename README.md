# Thread & Timber

A polished, dependency-free storefront prototype for a curated clothing and lifestyle store. It includes a customer shop, cart, UPI checkout flow, and an admin inventory/order dashboard.

## Run locally

Because this is a static site, no build step is required. Open `index.html` directly, or serve it locally:

```bash
python3 -m http.server 4173
# visit http://localhost:4173
```

Product inventory and the cart are persisted in the browser's `localStorage`, so the demo works without a database.

## UPI setup

The checkout currently demonstrates UPI Intent + QR using the placeholder VPA `threadandtimber@upi`. Before accepting real payments:

1. Create a merchant account with Razorpay, Cashfree, PhonePe, or another RBI-compliant provider.
2. Replace the placeholder VPA and create orders server-side using the provider SDK.
3. Verify payment signatures/webhooks on the server before marking an order as paid. Never trust a browser callback alone.
4. Add a backend database for products, customers, orders, stock reservations, and payment records.

The UI is intentionally ready for that backend: replace the `localStorage` calls in `app.js` with API calls and keep all payment secrets on the server.

## Included

- Responsive storefront with product filtering and sorting
- Cart with quantity controls and persistent local state
- UPI deep-link checkout and QR code flow
- Admin dashboard with revenue, orders, stock alerts, and add-product form
- Accessible labels, semantic sections, mobile layout, and empty states
