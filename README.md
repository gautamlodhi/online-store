# Thread & Timber

An Indian retail storefront prototype with a customer shop, cart, COD checkout, Razorpay UPI checkout and an admin order view. Unlike the earlier static demo, order totals are calculated from the server catalogue and UPI orders are only marked paid after payment-signature verification or a verified Razorpay webhook.

## Run locally

Requires Node.js 18 or newer (built-in `fetch`; no package install required).

```bash
node server.js
# open http://localhost:4173
```

The server stores order records in `data/orders.json` and uses `products.json` as the trusted catalogue/pricing source. Keep a persistent disk or move orders to a production database before deployment; the JSON file is a small single-process prototype store.

## Configure Razorpay UPI

1. Create and activate a Razorpay merchant account and enable UPI for the account.
2. Set the server environment variables (never put the secret in browser code):

```bash
export RAZORPAY_KEY_ID=rzp_live_your_key_id
export RAZORPAY_KEY_SECRET=your_server_side_key_secret
export RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
export ADMIN_TOKEN='use-a-long-random-private-token'
node server.js
```

3. In the Razorpay dashboard, add a webhook endpoint at `https://your-domain.example/api/webhooks/razorpay` and subscribe to `payment.captured` and `order.paid`. Use the same webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Configure your production domain and test a small payment before accepting customer orders.

The server creates provider orders, validates Razorpay's checkout signature with HMAC before setting `paymentStatus` to `paid`, and also accepts signed capture webhooks. Closing checkout or returning from a UPI app does not count as payment. A failed/unverified payment remains pending. Razorpay Checkout displays the available UPI methods, including QR/intent according to merchant and device support.

## Cash on delivery

COD orders are saved server-side as `confirmed` with payment status `collect_on_delivery`. This means the order is placed, not paid; collect payment at delivery and update fulfillment/payment records as your operations process requires. Orders can be viewed in `admin.html` with the server-side `ADMIN_TOKEN`. Do not expose that token publicly.

## Important prototype limits

- This is not a full production platform: admin sign-in, persistent database, shipping integration, stock reservation, refunds, and deployment hardening still need to be added.
- `products.json` is the authoritative price catalogue used at checkout. Admin product edits currently remain browser-local and do not change the server catalogue.
- Back up `data/orders.json`, use HTTPS in production, and set secrets through your host's secret manager.

## Included

- Responsive Indian-market storefront, INR pricing and product filters
- Shopping bag stored in the browser
- Server-calculated order totals and validated delivery details
- Razorpay UPI checkout with server-side signature verification and webhook reconciliation
- COD orders that remain marked unpaid/collect-on-delivery
- Private server-backed order list and local inventory dashboard
