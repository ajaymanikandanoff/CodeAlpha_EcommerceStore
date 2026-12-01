# Aurelia Server

Production-quality REST API for the Aurelia e-commerce platform.

## Stack
- Node.js + Express + TypeScript (ESM)
- MongoDB + Mongoose
- JWT auth, bcryptjs, zod validation
- Multer local uploads, helmet, cors, rate limiting
- node:test + supertest + mongodb-memory-server

## Setup
`ash
cp .env.example .env
npm install
npm run seed
npm run dev
`

## Scripts
- 
pm run dev - start dev server with tsx watch
- 
pm run build - compile TypeScript to dist
- 
pm start - run compiled server
- 
pm run seed - idempotent seed (clears then inserts)
- 
pm test - integration tests

## Seed Credentials
- Admin: dmin@aurelia.store / dmin123
- Demo: demo@aurelia.store / demo123
- Coupons: WELCOME10, LUXE20, FREESHIP

## API Notes
- Base prefix: /api
- Auth: Authorization: Bearer <token>
- List shape: { items, page, pages, total }
- Error shape: { success:false, message, errors? }
- Uploads served from /uploads; upload field name image.
