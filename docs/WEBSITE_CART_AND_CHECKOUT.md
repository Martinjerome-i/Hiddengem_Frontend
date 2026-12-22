# Website Cart, COD Checkout & Order Lookup — Hidden Gem Cafe

**Modules:** `assets/js/modules/cart.js`, `assets/js/modules/checkout.js`, `assets/css/ordering.css`

---

## 1. Persistent Shopping Cart (`modules/cart.js`)

- Persists cart items in `localStorage` under `hgc_cart_v1`.
- Stores **only** product IDs, slugs, names, display prices, image URLs, and quantities (`1..50`).
- Blocks unavailable items (`is_available: false`) from being added.
- Displays an estimated subtotal in the UI; **backend PostgreSQL prices and delivery fees remain authoritative**.
- Never stores customer phone numbers, addresses, or lookup tokens in `localStorage`.

---

## 2. Accessible COD Checkout Drawer (`modules/checkout.js`)

- Slide-over `role="dialog"` (`aria-modal="true"`) with keyboard Escape handling, focus restoration, and touch-friendly controls.
- **Geolocation:** Explains why GPS coordinates are required (delivery radius check), uses `navigator.geolocation.getCurrentPosition`, supports retry, and handles denied/unavailable/timeout states without fabricating coordinates.
- **Idempotency & Double-Submit Protection:** Generates a per-attempt `Idempotency-Key` (`crypto.randomUUID()`) and disables the submit button while the request is in flight.
- **Confirmation & Secure Lookup:** Clears `localStorage` cart only after `201 Created`, keeps the one-time `lookup_token` strictly in memory (never in `localStorage`, URLs, or console logs), and lets the customer check live order status via `GET /api/v1/orders/{order_number}` (`X-Order-Token` header).
