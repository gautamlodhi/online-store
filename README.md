# Thread & Timber

An Indian retail storefront prototype with a customer shop, cart, COD checkout, Razorpay UPI checkout and an admin order view. UPI orders are only marked as paid after the payment provider confirms the captured amount and currency, either through server-side verification or a signed webhook.

## Run locally

Requires Node.js 18 or newer (built-in `fetch`; no package install required).

```bash
node server.js
# open http://localhost:4173
```

The server stores order records in `data/orders.json`, uses `products.json` as the trusted product/price source, and keeps editable categories in `categories.json`. Keep a persistent disk or move orders to a production database before deployment; JSON storage is for this small single-process prototype.

## UPI payments

1. Create a Razorpay merchant account and enable UPI.
2. Set credentials on the server (never put the secret in browser code):

```bash
export RAZORPAY_KEY_ID=rzp_live_your_key_id
export RAZORPAY_KEY_SECRET=your_server_side_key_secret
export RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
export ADMIN_TOKEN='use-a-long-random-private-token'
node server.js
```

3. Configure `https://your-domain.example/api/webhooks/razorpay` in the Razorpay dashboard for the `payment.captured` event, using the same webhook secret.
4. Test UPI checkout on your production HTTPS domain before taking live orders.

The provider checkout opens its supported UPI options automatically. The server creates a Razorpay order for the amount calculated from the server catalogue. The browser callback is not trusted by itself: the server checks the Razorpay signature and fetches the payment to ensure it is captured for the expected amount and INR currency. A signed `payment.captured` webhook provides automatic reconciliation if the customer leaves checkout before returning. Orders remain pending until one of these checks confirms payment. This requires valid Razorpay credentials and webhook configuration; a static HTML preview cannot accept or verify payments.

## Delivery PIN and shipping

At checkout, the customer can enter a six-digit Indian PIN code or explicitly choose **Use my location**. The browser then requests geolocation permission and attempts a reverse lookup through OpenStreetMap Nominatim to prefill the postal code. Location may be approximate or unavailable, so customers must verify the PIN; manual entry remains available. The server validates PIN format. Shipping is calculated from the server-side item subtotal: ₹79 below ₹2,000 and free at/above ₹2,000. Adjust `SHIPPING_FEE` and `FREE_SHIPPING_MINIMUM` in `server.js` to match your actual policy. The prototype does not yet verify serviceability by PIN with a courier.

## Cash on delivery

COD orders are saved as confirmed orders with `collect_on_delivery` payment status. This means the order is placed, not paid; collect payment at delivery. Orders can be viewed in `admin.html` using the server-side `ADMIN_TOKEN`. Do not expose this token publicly.

## Categories and search

Categories are managed by the authenticated admin API and persisted in `categories.json`. Renaming a category also updates the server catalogue; deleting is blocked while products still use it. Storefront search switches to a horizontal product-result layout with photo, product details and price. Product additions/edits remain browser-local in the current prototype; edit `products.json` to change the authoritative products and checkout prices.

## Prototype limits

- Use a production database, authentication system and persistent backups before launch.
- Product management in the dashboard is still local-only; `products.json` is the authoritative checkout catalogue.
- PIN lookup is a convenience, not a courier serviceability check. Location requires explicit permission and is sent to OpenStreetMap's public geocoding service.
- Add fulfillment workflows, rate limiting, privacy disclosures, HTTPS, and deployment hardening before production.
