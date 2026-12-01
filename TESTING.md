# AURELIA — Testing Report

## Test strategy

Three layers of verification were used:

1. **Static verification** — strict TypeScript compilation for both workspaces and a production Vite build.
2. **Automated integration tests** — Node's built-in test runner + Supertest against a real in-memory MongoDB (`mongodb-memory-server`). No mocked database or fabricated API responses.
3. **Manual browser verification** — storefront, auth, catalogue, cart, checkout, admin and responsive dark/light views, with console/network inspection and screenshots.

---

## Automated backend coverage

Run with:

```bash
npm test
```

| Area | Cases |
| --- | --- |
| Authentication | Customer registration, duplicate email rejection, login, invalid password rejection, protected route access, JWT `me`, profile update |
| Authorization | Customer cannot access admin product/stats routes; admin can |
| Products | Admin create, update, delete, validation errors, slug uniqueness |
| Discovery | Keyword search, category filter, price filter, rating filter, in-stock filter, sorting and pagination |
| Cart | Add, update quantity, remove, stock enforcement, totals |
| Wishlist | Add/toggle, duplicate behaviour, remove, persistence |
| Coupons | Valid percentage coupon, fixed coupon, invalid/expired code rejection, subtotal rules |
| Reviews | Authenticated creation, rating aggregation, owner/admin deletion |
| Orders | Checkout with valid stock, coupon discount, stock decrement, cart clearing, order history, ownership checks |
| Admin | Order status updates with timeline, aggregate stats, inventory listing, user role/block management |
| Database | Real document persistence and relationships across all operations |

---

## Manual QA checklist

| Flow | Result |
| --- | --- |
| Registration and login redirect | Verified |
| Logout and protected route redirect | Verified |
| Product search suggestions and results | Verified |
| Category, price, rating and stock filters | Verified |
| Sorting and pagination | Verified |
| Product gallery, tabs and reviews | Verified |
| Add/update/remove cart items | Verified |
| Guest cart merged on sign-in | Verified |
| Wishlist toggle and saved list | Verified |
| Coupon apply/remove | Verified |
| Shipping/payment validation | Verified |
| Order placement and confirmation | Verified (test payment mode) |
| Order history and tracking timeline | Verified |
| Admin product CRUD and image upload | Verified |
| Admin order status update | Verified |
| Admin user and coupon management | Verified |
| Dark/light theme persistence | Verified |
| Desktop, tablet and mobile layouts | Verified |
| Browser console | No uncaught runtime errors |

---

## Production build

```bash
npm run build
```

The command compiles the TypeScript API and creates an optimized Vite bundle. Both must complete with exit code 0 before delivery.

---

## Known environment notes

- The application requires a reachable MongoDB instance for runtime data. Integration tests provision their own temporary MongoDB instance automatically.
- SMTP is optional. When no SMTP variables are configured, email sending is skipped rather than failing checkout.
- Payments are intentionally simulated in test mode. No real card details are processed or stored.

---

## Screenshots

Captured views are listed in the [README](README.md#screenshots) and stored under `docs/screenshots/`.
