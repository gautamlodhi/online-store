# TheLodhi

A small Indian marketplace storefront with UPI checkout, COD, coupons, PIN-assisted delivery, customer profile, and a private admin dashboard.

## Run

Node.js 18+ required. The server uses built-in modules and `fetch`.

```bash
node server.js
# http://localhost:4173
```

## Payments (Razorpay)

Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` as server environment variables. Set `ADMIN_TOKEN` to a long random secret as well. Never put secrets in frontend files. Configure a Razorpay webhook at `/api/webhooks/razorpay` for `payment.captured`.

The site never treats opening UPI, closing checkout, or a browser callback alone as proof of payment. The server verifies the Razorpay signature and fetches the payment to check captured status, amount and INR currency; signed webhooks reconcile customers who leave checkout. Pending checkouts can be cancelled. A captured payment cannot be cancelled by the customer UI; contact the store to request a refund. Keep production webhook secrets private.

## Coupons and delivery

Server-side coupon codes: `WELCOME10` (10% off, up to ₹250, minimum cart ₹499) and `THELO DHI` (₹100 off, minimum cart ₹999). Coupon eligibility and totals are recalculated by the server for every order. Delivery is ₹79 below ₹2,000 and free above it. Edit `COUPONS`, `SHIPPING_FEE`, and `FREE_SHIPPING_MINIMUM` in `server.js` to update these demo policies.

Customers may type a PIN code or request browser location permission to try filling it. Location-based postcode lookup is approximate; customers must verify the PIN. This does not confirm courier serviceability.

## Admin dashboard and categories

Run with `ADMIN_TOKEN` set. Enter that token on `admin.html` to load orders and manage categories. Categories support add, rename, delete (only when empty), drag/drop reorder, and arrow-button reorder. Orders are stored in `data/orders.json`; catalogue and categories are JSON-file-backed prototypes. For real deployments use a database and secure admin authentication.

## Customer profile

The profile page saves delivery details, recent order references and pending-checkout cancellation credentials in the current browser's local storage. It is not a registered account or a cross-device order history. Avoid saving information on shared devices. Build authenticated customer accounts before using this as a production profile system.

## Prototype limitations

- Use a production database with backups, authentication, rate limiting, HTTPS and privacy notices before launch.
- Product edits in the dashboard remain local-only; `products.json` remains the trusted checkout catalogue.
- Pending UPI orders are not marked paid unless the provider confirms capture. If payment status is uncertain, check Razorpay dashboard before retrying.
- Customer cancellation is available only before payment capture; captured transactions require merchant support/refund handling.
