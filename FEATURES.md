# AURELIA — Feature Documentation

This document maps every requested capability to the implemented code path.

## 1. Storefront experience

| Feature | Implementation |
| --- | --- |
| Editorial home page | `client/src/pages/Home.tsx` — animated hero, marquee, category rail, featured products, editorial split, value propositions, testimonials and membership CTA |
| Premium brand identity | AURELIA wordmark, monogram, champagne/ink palette, Manrope + Playfair Display typography, custom SVG favicon |
| Dark/light mode | `ThemeContext`, persisted preference, system default detection, animated header toggle |
| Modern navigation | Sticky glass header, live search suggestions, account dropdown, cart/wishlist counters, mobile drawer |
| Responsive layouts | Mobile-first Tailwind grids across every page |
| Smooth animation | Framer Motion page/section/card transitions, hover lift, layout animations and micro-interactions |
| Loading skeletons | Product grids, detail view, admin tables and page loader |
| Toast notifications | Central React Hot Toast configuration plus context/service feedback |
| Empty & error states | Reusable `EmptyState` / `ErrorState`, API failure handling and 404 page |

## 2. Catalogue & discovery

| Feature | Implementation |
| --- | --- |
| Product listing and pagination | `GET /api/products`, page/pages/total response, `Pagination` component |
| Categories | Mongoose category model, seeded collections, category page and shop filtering |
| Product descriptions | Short and long descriptions, highlights, specifications tabs |
| Image gallery | Multi-image thumbnail gallery with animated main image and fallback |
| Prices & stock | Price, compare-at price, discount badges, stock count and sold-out states |
| Search | Debounced live suggestions, full results page, trending terms |
| Filters | Category, min/max price, minimum rating, in-stock toggle, removable filter chips |
| Sorting | Featured, newest, price ascending/descending, rating, popularity |
| Related products | `GET /api/products/:id/related` based on category/tags |
| Ratings & reviews | Aggregated product rating, review list, authenticated review submission and owner/admin deletion |

## 3. Shopping flow

| Feature | Implementation |
| --- | --- |
| Add/remove/update cart | `ShopContext` with authenticated API calls and guest local storage |
| Persistent cart | Guest cart stored locally, merged into the server cart after sign-in |
| Wishlist | Guest local storage and DB-backed wishlist with toggle API |
| Checkout | Address form, validation, payment method selection, order review |
| Shipping details | Full address model persisted with every order |
| Coupons | `WELCOME10`, `LUXE20`, `FREESHIP`; server-side validation of minimum order, expiry, usage and discount caps |
| Order placement | Server recalculates prices, validates stock, decrements inventory, clears cart and creates timeline |
| Confirmation | Dedicated animated confirmation page with order summary |
| Order history | Paginated and status-filtered customer orders |
| Order tracking | Visual progress timeline, status events, delivery address and test transaction ID |

## 4. Authentication & security

| Feature | Implementation |
| --- | --- |
| Registration | Validated name/email/password, bcrypt hash, immediate JWT session |
| Login/logout | Token persisted in local storage, auth context and interceptor |
| JWT authentication | Bearer token on all protected endpoints |
| Protected routes | Customer and admin route guards with redirect to login |
| Profile editing | Name, email, phone and avatar updates |
| Password change | Current-password verification and bcrypt rehash |
| Role-based access | `requireAuth` / `requireAdmin` middleware plus admin UI guard |
| Input validation | Zod schemas server-side and form validation client-side |
| Rate limiting | Authentication and coupon validation routes |
| Error handling | Centralized Express error middleware with sanitized messages |

## 5. Admin studio

| Feature | Implementation |
| --- | --- |
| Total sales/revenue/orders/products/users | `/api/admin/stats` with aggregation pipelines |
| Sales charts | Recharts area chart fed by monthly revenue/order aggregates |
| Recent orders & top products | Dashboard cards and tables |
| Low-stock monitoring | Inventory count surfaced as an actionable alert |
| Product management | Full CRUD, image upload, featured/visibility toggles, search and pagination |
| Order management | Filtering, detailed order inspector and status updates with timeline events |
| User management | Role promotion/demotion, block/unblock and removal |
| Coupon management | Create/delete promotions with flexible rules |
| Inventory management | Stock editing through product CRUD with enforcement at checkout |

## 6. Advanced capabilities

| Feature | Implementation |
| --- | --- |
| Recommendations | Category/tag-based related products and recently viewed carousel |
| Search suggestions | Dedicated lightweight suggestions endpoint |
| Email notifications | Optional Nodemailer order confirmation when SMTP is configured |
| Payment gateway test mode | Clearly labelled simulation; no card numbers stored or transmitted to a processor |
| Image upload | Admin multipart upload with MIME/size validation and static serving |
| Pagination | Products, orders, users, reviews and admin inventory |
| Form validation | Controlled forms with inline/toast feedback and server trust boundaries |
| Recently viewed | Persistent client-side product history |

---

## Design system notes

- **Palette:** ink `#0d1218`, champagne `#dbba79`, bone `#f7f5f0`, mist `#edf0f2`.
- **Typography:** Manrope for UI clarity, Playfair Display for editorial headlines.
- **Shape language:** 16–32px radii, generous whitespace, thin borders, soft elevation.
- **Motion:** 250–800ms easing curves; no motion used to hide missing functionality.
- **Accessibility:** semantic landmarks, labelled inputs, focus rings, keyboard-operable modals and aria labels on icon controls.
