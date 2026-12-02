# AURELIA — Premium Full Stack E-Commerce Platform

AURELIA is a production-style e-commerce experience built for the **CodeAlpha Full Stack Development Internship**. It combines an editorial, design-led storefront with a complete REST API, MongoDB persistence, JWT authentication, role-based administration, inventory control, coupons, order fulfilment and a real analytics dashboard.

> **Brand idea:** *Objects for considered living.* Fewer, better things — presented with the restraint of an Apple Store and the editorial confidence of a modern premium Shopify brand.

---

## Table of contents

- [Highlights](#highlights)
- [Technology stack](#technology-stack)
- [Pages](#pages)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [API overview](#api-overview)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [Project structure](#project-structure)
- [Deployment notes](#deployment-notes)

---

## Highlights

- **18 complete pages** — storefront, catalogue, product detail, search, wishlist, bag, checkout, authentication, profile, orders, tracking, about, contact, 404 and four admin screens.
- **Premium UI system** — editorial typography (Manrope + Playfair Display), champagne/ink palette, dark and light modes, Framer Motion transitions, skeleton loaders, toasts, empty/error states and responsive layouts.
- **Real data everywhere** — MongoDB/Mongoose models with REST APIs. No fake database or hardcoded product catalogue at runtime.
- **Full commerce flow** — persistent cart, wishlist, search suggestions, category/price/rating filters, sorting, pagination, coupons, stock validation, order placement, order history and live status tracking.
- **Authentication & RBAC** — bcrypt hashing, JWT bearer tokens, guarded customer and admin routes, profile editing and password changes.
- **Admin studio** — revenue/order/product/customer metrics, Recharts sales chart, recent orders, product CRUD with image upload, order status updates, customer management and coupon management.
- **Test mode payments** — card and cash-on-delivery flows with a clearly labelled simulated gateway. No real card data is stored.
- **Optional email notifications** — order confirmation emails when SMTP credentials are configured; safely disabled otherwise.

---

## Technology stack

### Frontend
| Technology | Purpose |
| --- | --- |
| React 18 + TypeScript | Component-driven UI with static typing |
| Vite 6 | Fast dev server and production bundling |
| Tailwind CSS 3 | Design system and responsive layout |
| Framer Motion | Page, card and micro-interactions |
| Lucide React | Icon system |
| Recharts | Admin analytics charts |
| React Router 6 | Routing, guards and nested admin layout |
| Axios | Typed API client with auth interceptors |
| React Hot Toast | Feedback notifications |

### Backend
| Technology | Purpose |
| --- | --- |
| Node.js + Express | REST API server |
| TypeScript | Typed backend source |
| MongoDB + Mongoose | Documents, validation, indexes and relations |
| JWT + bcryptjs | Authentication and password hashing |
| Zod | Request validation |
| Multer | Local product image upload |
| Nodemailer | Optional transactional email |
| node:test + Supertest | Integration tests |

---

## Pages

### Storefront
1. Home — hero, marquee, category rail, featured/new products, editorial story, testimonials
2. Shop — filters, sorting, search, pagination, mobile filter drawer
3. Categories — collection overview
4. Product details — gallery, stock, options, tabs, specifications, reviews, related and recently viewed
5. Search results — live suggestions, trending terms, results and pagination
6. Wishlist
7. Shopping bag
8. Checkout — shipping, payment test mode, coupons and order summary
9. Login
10. Register
11. User profile — details, security, recent orders
12. Order history — status filtering and pagination
13. Order tracking — timeline and delivery details
14. Order confirmation
15. About us
16. Contact us
17. 404

### Admin studio
18. Dashboard — KPI cards, sales chart, top products, recent orders, low-stock alert
19. Product management — create, edit, delete, upload, search, featured/visibility flags
20. Order management — filter, inspect, update fulfilment status
21. Customer management — roles, blocking and removal
22. Coupon management — create, list and remove promotions

---

## Architecture

```
Browser (React SPA)
  ├── Contexts: Auth, Theme, Shop (cart/wishlist/recent)
  ├── Typed Axios client — Bearer token interceptor
  └── Routes with protected customer + admin layouts
             │  HTTP /api
             ▼
Express REST API
  ├── Middleware: helmet, cors, rate limit, auth, RBAC, validation, errors
  ├── Services: pricing, stock, coupons, orders, reviews, upload, email
  └── Mongoose models: User, Product, Category, Cart, Order, Review, Coupon
             │
             ▼
MongoDB
```

Guest carts and wishlists are stored locally and merged into the authenticated account on sign-in, so the shopping experience survives reloads and authentication transitions.

---

## Getting started

### Prerequisites

- Node.js 20+
- npm 10+
- MongoDB 7+ (local service or Atlas URI)

### 1. Install

```bash
git clone https://github.com/ajaymanikandanoff/CodeAlpha_EcommerceStore.git
cd CodeAlpha_EcommerceStore
npm install
```

### 2. Configure

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/aurelia
JWT_SECRET=use-a-long-random-string-here
CLIENT_URL=http://localhost:5173
```

### 3. Seed the database

```bash
npm run seed
```

This creates six categories, 20+ photography-backed products, a demo customer, an admin and three coupons.

### 4. Run both apps

```bash
npm run dev
```

- Storefront: <http://localhost:5173>
- API: <http://localhost:5000/api>
- Health check: <http://localhost:5000/api/health>

---

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `demo@aurelia.store` | `demo123` |
| Admin | `admin@aurelia.store` | `admin123` |

Coupons seeded for testing: `WELCOME10`, `LUXE20`, `FREESHIP`.

---

## Environment variables

### Server

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | local `aurelia` DB |
| `JWT_SECRET` | Token signing secret | development fallback |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional email configuration | disabled |

### Client

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | API base URL | `/api` via Vite proxy |

> Never commit `.env` files. Only `.env.example` files are versioned.

---

## Available scripts

Run from the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start API and Vite dev server together |
| `npm run dev:client` | Start only the storefront |
| `npm run dev:server` | Start only the API |
| `npm run build` | Build API and storefront for production |
| `npm run seed` | Seed MongoDB with demo data |
| `npm test` | Run backend integration tests |
| `npm start` | Start the compiled API |

---

## API overview

| Domain | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/password` |
| Products | `GET /products`, `GET /products/suggestions`, `GET /products/:slug`, `GET /products/:id/related`, `POST/PUT/DELETE /products` |
| Categories | `GET /categories`, `POST/PUT/DELETE /categories` |
| Reviews | `GET/POST /products/:id/reviews`, `DELETE /reviews/:id` |
| Wishlist | `GET /wishlist`, `POST /wishlist/:productId`, `DELETE /wishlist/:productId` |
| Cart | `GET /cart`, `POST /cart`, `PUT /cart/:productId`, `DELETE /cart/:productId`, `DELETE /cart` |
| Coupons | `POST /coupons/validate`, `GET/POST /coupons`, `PUT/DELETE /coupons/:id` |
| Orders | `POST /orders`, `GET /orders`, `GET /orders/:id`, `GET /orders/:id/track`, `PUT /orders/:id/status` |
| Admin | `GET /admin/stats`, `GET /admin/orders`, `GET /admin/inventory`, `GET/PUT/DELETE /users` |
| Upload | `POST /upload` (admin, multipart `image`) |

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

---

## Testing

Integration tests use a real in-memory MongoDB instance via `mongodb-memory-server` and Supertest. Covered flows include registration/login, RBAC, product CRUD, search/filter/sort, cart, wishlist, coupon validation, order placement with stock updates, reviews and admin analytics.

```bash
npm test
```

The production build is verified with:

```bash
npm run build
```

See [TESTING.md](TESTING.md) for the detailed test report and [FEATURES.md](FEATURES.md) for the complete feature inventory.

---

## Screenshots

Screenshots are stored in [`docs/screenshots`](docs/screenshots).

| View | File |
| --- | --- |
| Home hero | `docs/screenshots/01-home.png` |
| Shop with filters | `docs/screenshots/02-shop.png` |
| Product detail | `docs/screenshots/03-product.png` |
| Shopping bag | `docs/screenshots/04-cart.png` |
| Checkout | `docs/screenshots/05-checkout.png` |
| Admin dashboard | `docs/screenshots/06-admin.png` |
| Admin products | `docs/screenshots/07-admin-products.png` |
| Dark mode | `docs/screenshots/08-dark-home.png` |

---

## Project structure

```
CodeAlpha_EcommerceStore/
├── client/                     # React + Vite storefront
│   ├── public/
│   └── src/
│       ├── components/         # Layout, product, UI primitives
│       ├── context/            # Auth, theme, shop state
│       ├── lib/                # API client and helpers
│       ├── pages/              # Storefront pages
│       │   └── admin/          # Admin studio pages
│       ├── types/              # Shared TypeScript contracts
│       ├── App.tsx
│       └── main.tsx
├── server/                     # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   └── seed.ts
│   ├── tests/
│   └── uploads/
├── docs/
│   └── screenshots/
├── .env.example
├── .gitignore
├── FEATURES.md
├── TESTING.md
└── README.md
```

---

## Deployment notes

1. Build both workspaces with `npm run build`.
2. Serve `client/dist` as a static SPA with a fallback to `index.html` (`client/vercel.json` is configured for Vercel).
3. Run `node server/dist/index.js` (or `npm start` inside `server/`) with production environment variables (`render.yaml` is configured for Render).
4. Use a managed MongoDB (Atlas) connection string and a strong `JWT_SECRET`.
5. Configure `CLIENT_URL` on Render to the deployed Vercel frontend origin (comma-separated if multiple) and `VITE_API_URL` on Vercel to `https://<your-render-service>.onrender.com/api`.
6. Uploaded images persist in `server/uploads` on disk; on Render's free tier disk storage is ephemeral across redeploys/restarts, so replace local storage with object storage (e.g., Cloudinary/S3) if you need persistent admin uploads.

---

**Built as a complete internship deliverable — not a template.** Every page is connected to the API and database, with a coherent brand system from the first pixel to the final order status update.
