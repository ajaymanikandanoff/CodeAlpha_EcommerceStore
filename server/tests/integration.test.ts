import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-aurelia';
process.env.JWT_EXPIRES_IN = '1d';
process.env.CLIENT_URL = 'http://localhost:5173';

let mongod: MongoMemoryServer;
let app: any;
let models: any;

const resetDB = async () => {
  const { User, Category, Product, Coupon, Cart, Order, Review } = models;
  await Promise.all([Review.deleteMany({}), Order.deleteMany({}), Cart.deleteMany({}), Coupon.deleteMany({}), Product.deleteMany({}), Category.deleteMany({}), User.deleteMany({})]);

  const cat = await Category.create({ name: 'Audio', slug: 'audio', description: 'Audio gear', image: 'img', icon: 'headphones' });

  await Product.insertMany([
    { name: 'Alpha Headphones', slug: 'alpha-headphones', shortDescription: 'Alpha', description: 'Alpha desc', price: 100, compareAtPrice: 120, category: cat._id, brand: 'Aurelia', images: ['a.jpg'], stock: 5, features: ['ANC'], tags: ['audio'], isFeatured: true, badge: 'Best', averageRating: 4.5, reviewCount: 2, numReviews: 2, sold: 10 },
    { name: 'Beta Earbuds', slug: 'beta-earbuds', shortDescription: 'Beta', description: 'Beta desc', price: 50, category: cat._id, brand: 'Beta', images: ['b.jpg'], stock: 0, features: [], tags: ['audio'], isFeatured: false, badge: '', averageRating: 3.0, reviewCount: 1, numReviews: 1, sold: 3 },
    { name: 'Gamma Speaker', slug: 'gamma-speaker', shortDescription: 'Gamma', description: 'Gamma desc', price: 200, category: cat._id, brand: 'Aurelia', images: ['c.jpg'], stock: 10, features: [], tags: ['home'], isFeatured: false, badge: '', averageRating: 0, reviewCount: 0, numReviews: 0, sold: 0 },
  ]);

  await User.create({ name: 'Admin User', email: 'admin@test.com', password: 'admin123', role: 'admin' });
  await User.create({ name: 'Demo User', email: 'demo@test.com', password: 'demo123', role: 'user' });

  await Coupon.insertMany([
    { code: 'WELCOME10', discountType: 'percent', value: 10, minOrder: 0, isActive: true },
    { code: 'LUXE20', discountType: 'percent', value: 20, minOrder: 200, maxDiscount: 150, isActive: true },
    { code: 'FREESHIP', discountType: 'fixed', value: 12, minOrder: 0, isActive: true },
  ]);
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  const { connectDB } = await import('../src/db.js');
  const { createApp } = await import('../src/app.js');
  await connectDB(process.env.MONGODB_URI);
  app = createApp();
  models = {
    User: (await import('../src/models/User.js')).User,
    Category: (await import('../src/models/Category.js')).Category,
    Product: (await import('../src/models/Product.js')).Product,
    Coupon: (await import('../src/models/Coupon.js')).Coupon,
    Cart: (await import('../src/models/Cart.js')).Cart,
    Order: (await import('../src/models/Order.js')).Order,
    Review: (await import('../src/models/Review.js')).Review,
  };
});

beforeEach(async () => {
  await resetDB();
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

async function login(email: string, password: string) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  assert.equal(res.status, 200, res.text);
  return res.body.token as string;
}

test('health check', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('auth register, duplicate, login, me, profile, password', async () => {
  const reg = await request(app).post('/api/auth/register').send({ name: 'New User', email: 'new@test.com', password: 'secret1' });
  assert.equal(reg.status, 201);
  assert.ok(reg.body.token);
  assert.equal(reg.body.user.email, 'new@test.com');
  assert.ok(reg.body.user.id);

  const dup = await request(app).post('/api/auth/register').send({ name: 'New User', email: 'new@test.com', password: 'secret1' });
  assert.equal(dup.status, 409);

  const bad = await request(app).post('/api/auth/login').send({ email: 'new@test.com', password: 'wrong' });
  assert.equal(bad.status, 401);

  const token = await login('new@test.com', 'secret1');
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.name, 'New User');

  const profile = await request(app).put('/api/auth/profile').set('Authorization', `Bearer ${token}`).send({ name: 'Updated User', phone: '123' });
  assert.equal(profile.status, 200);
  assert.equal(profile.body.user.name, 'Updated User');

  const pw = await request(app).put('/api/auth/password').set('Authorization', `Bearer ${token}`).send({ currentPassword: 'secret1', newPassword: 'secret2' });
  assert.equal(pw.status, 200);

  const oldLogin = await request(app).post('/api/auth/login').send({ email: 'new@test.com', password: 'secret1' });
  assert.equal(oldLogin.status, 401);
  const newLogin = await request(app).post('/api/auth/login').send({ email: 'new@test.com', password: 'secret2' });
  assert.equal(newLogin.status, 200);
});

test('protected routes and RBAC', async () => {
  const userToken = await login('demo@test.com', 'demo123');
  const adminToken = await login('admin@test.com', 'admin123');

  const noAuth = await request(app).get('/api/cart');
  assert.equal(noAuth.status, 401);

  const userAdmin = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${userToken}`);
  assert.equal(userAdmin.status, 403);

  const adminStats = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminStats.status, 200);
  assert.ok(typeof adminStats.body.totalProducts === 'number');
});

test('products list, search, filters, sort, pagination', async () => {
  const list = await request(app).get('/api/products?page=1&limit=2');
  assert.equal(list.status, 200);
  assert.equal(list.body.items.length, 2);
  assert.equal(list.body.pages, 2);
  assert.equal(list.body.total, 3);

  const search = await request(app).get('/api/products?q=alpha');
  assert.equal(search.body.items.length, 1);
  assert.equal(search.body.items[0].name, 'Alpha Headphones');

  const inStock = await request(app).get('/api/products?inStock=true');
  assert.equal(inStock.body.items.length, 2);

  const price = await request(app).get('/api/products?minPrice=90&maxPrice=150');
  assert.equal(price.body.items.length, 1);

  const rating = await request(app).get('/api/products?rating=4');
  assert.equal(rating.body.items.length, 1);

  const sort = await request(app).get('/api/products?sort=price-asc');
  assert.equal(sort.body.items[0].price, 50);

  const suggestions = await request(app).get('/api/products/suggestions?q=al');
  assert.ok(suggestions.body.items.length >= 1);

  const emptyCat = await request(app).get('/api/products?categorySlug=does-not-exist');
  assert.equal(emptyCat.body.items.length, 0);
  assert.equal(emptyCat.body.pages, 1);
});

test('product detail, related, reviews lifecycle', async () => {
  const list = await request(app).get('/api/products');
  const alpha = list.body.items.find((p: any) => p.slug === 'alpha-headphones');
  const detail = await request(app).get(`/api/products/${alpha.slug}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.name, 'Alpha Headphones');

  const related = await request(app).get(`/api/products/${alpha._id}/related`);
  assert.equal(related.status, 200);
  assert.ok(Array.isArray(related.body.items));

  const token = await login('demo@test.com', 'demo123');
  const review = await request(app).post(`/api/products/${alpha._id}/reviews`).set('Authorization', `Bearer ${token}`).send({ rating: 5, title: 'Great', comment: 'Excellent sound quality' });
  assert.equal(review.status, 201);

  const reviews = await request(app).get(`/api/products/${alpha._id}/reviews`);
  assert.equal(reviews.status, 200);
  assert.ok(reviews.body.items.length >= 1);

  const productAfter = await request(app).get(`/api/products/${alpha.slug}`);
  assert.ok(productAfter.body.averageRating > 0);
});

test('cart operations and stock enforcement', async () => {
  const token = await login('demo@test.com', 'demo123');

  const add = await request(app).post('/api/cart').set('Authorization', `Bearer ${token}`).send({ productId: (await productId('alpha-headphones')), quantity: 2 });
  assert.equal(add.status, 200);
  assert.equal(add.body.totalItems, 2);

  const products = await request(app).get('/api/products');
  const alphaId = products.body.items.find((p: any) => p.slug === 'alpha-headphones')._id;
  const update = await request(app).put(`/api/cart/${alphaId}`).set('Authorization', `Bearer ${token}`).send({ quantity: 4 });
  assert.equal(update.status, 200);
  assert.equal(update.body.items[0].quantity, 4);

  const over = await request(app).put(`/api/cart/${alphaId}`).set('Authorization', `Bearer ${token}`).send({ quantity: 99 });
  assert.equal(over.status, 400);

  const remove = await request(app).delete(`/api/cart/${alphaId}`).set('Authorization', `Bearer ${token}`);
  assert.equal(remove.status, 200);
  assert.equal(remove.body.totalItems, 0);

  const clearAdd = await request(app).post('/api/cart').set('Authorization', `Bearer ${token}`).send({ productId: alphaId, quantity: 1 });
  assert.equal(clearAdd.status, 200);
  const cleared = await request(app).delete('/api/cart').set('Authorization', `Bearer ${token}`);
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.totalItems, 0);
});

async function productId(slug: string) {
  const list = await request(app).get('/api/products');
  return list.body.items.find((p: any) => p.slug === slug)._id;
}

test('wishlist toggle and list', async () => {
  const token = await login('demo@test.com', 'demo123');
  const alphaId = await productId('alpha-headphones');

  const toggle = await request(app).post(`/api/wishlist/${alphaId}`).set('Authorization', `Bearer ${token}`);
  assert.equal(toggle.status, 200);
  assert.equal(toggle.body.added, true);

  const list = await request(app).get('/api/wishlist').set('Authorization', `Bearer ${token}`);
  assert.equal(list.status, 200);
  assert.equal(list.body.items.length, 1);

  const toggleOff = await request(app).post(`/api/wishlist/${alphaId}`).set('Authorization', `Bearer ${token}`);
  assert.equal(toggleOff.body.added, false);
});

test('coupon validation', async () => {
  const valid = await request(app).post('/api/coupons/validate').send({ code: 'WELCOME10', subtotal: 100 });
  assert.equal(valid.status, 200);
  assert.equal(valid.body.discount, 10);

  const fixed = await request(app).post('/api/coupons/validate').send({ code: 'FREESHIP', subtotal: 100 });
  assert.equal(fixed.body.discount, 12);

  const minOrder = await request(app).post('/api/coupons/validate').send({ code: 'LUXE20', subtotal: 100 });
  assert.equal(minOrder.status, 400);

  const okMin = await request(app).post('/api/coupons/validate').send({ code: 'LUXE20', subtotal: 200 });
  assert.equal(okMin.status, 200);

  const invalid = await request(app).post('/api/coupons/validate').send({ code: 'NOPE', subtotal: 100 });
  assert.equal(invalid.status, 404);
});

test('checkout places order, decrements stock, clears cart, history and tracking', async () => {
  const token = await login('demo@test.com', 'demo123');
  const alphaId = await productId('alpha-headphones');

  await request(app).post('/api/cart').set('Authorization', `Bearer ${token}`).send({ productId: alphaId, quantity: 2 });

  const before = await request(app).get('/api/products');
  const beforeStock = before.body.items.find((p: any) => p.slug === 'alpha-headphones').stock;

  const order = await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`).send({
    items: [{ productId: alphaId, quantity: 2 }],
    shippingAddress: { fullName: 'Demo User', phone: '123', street: '1 Main St', city: 'NYC', state: 'NY', postalCode: '10001', country: 'US' },
    paymentMethod: 'card',
    couponCode: 'WELCOME10',
    paymentDetails: { cardNumber: '4242424242424242', cardHolder: 'Demo' },
  });
  assert.equal(order.status, 201);
  assert.ok(order.body.order._id);
  assert.equal(order.body.order.status, 'pending');
  assert.ok(order.body.order.paymentMethod === 'card');

  const after = await request(app).get('/api/products');
  const afterStock = after.body.items.find((p: any) => p.slug === 'alpha-headphones').stock;
  assert.equal(afterStock, beforeStock - 2);

  const cart = await request(app).get('/api/cart').set('Authorization', `Bearer ${token}`);
  assert.equal(cart.body.totalItems, 0);

  const history = await request(app).get('/api/orders').set('Authorization', `Bearer ${token}`);
  assert.equal(history.status, 200);
  assert.ok(history.body.items.length >= 1);

  const track = await request(app).get(`/api/orders/${order.body.order._id}/track`);
  assert.equal(track.status, 200);
  assert.equal(track.body.order._id, order.body.order._id);

  const detail = await request(app).get(`/api/orders/${order.body.order._id}`).set('Authorization', `Bearer ${token}`);
  assert.equal(detail.status, 200);
});

test('admin product CRUD and inventory search', async () => {
  const adminToken = await login('admin@test.com', 'admin123');

  const create = await request(app).post('/api/products').set('Authorization', `Bearer ${adminToken}`).send({
    name: 'Delta Lamp', slug: 'delta-lamp', shortDescription: 'Delta', description: 'Delta desc', price: 80, category: (await categoryId()), brand: 'Aurelia', images: ['d.jpg'], stock: 3, features: [], tags: ['home'], isFeatured: false, isActive: true,
  });
  assert.equal(create.status, 201);
  const id = create.body.product._id;

  const update = await request(app).put(`/api/products/${id}`).set('Authorization', `Bearer ${adminToken}`).send({ price: 90, stock: 7 });
  assert.equal(update.status, 200);
  assert.equal(update.body.product.price, 90);

  const inventory = await request(app).get('/api/admin/inventory?q=delta').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(inventory.status, 200);
  assert.equal(inventory.body.items.length, 1);

  const del = await request(app).delete(`/api/products/${id}`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(del.status, 200);
});

async function categoryId() {
  const cats = await request(app).get('/api/categories');
  return cats.body.items[0]._id;
}

test('admin order status update and user/coupon management', async () => {
  const adminToken = await login('admin@test.com', 'admin123');
  const userToken = await login('demo@test.com', 'demo123');
  const alphaId = await productId('alpha-headphones');

  // place an order as user
  await request(app).post('/api/cart').set('Authorization', `Bearer ${userToken}`).send({ productId: alphaId, quantity: 1 });
  const order = await request(app).post('/api/orders').set('Authorization', `Bearer ${userToken}`).send({
    items: [{ productId: alphaId, quantity: 1 }],
    shippingAddress: { fullName: 'Demo User', phone: '123', street: '1 Main St', city: 'NYC', state: 'NY', postalCode: '10001', country: 'US' },
    paymentMethod: 'cod',
  });
  assert.equal(order.status, 201);

  const updated = await request(app).put(`/api/orders/${order.body.order._id}/status`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'shipped', note: 'Out for delivery' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.order.status, 'shipped');

  const orders = await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(orders.status, 200);
  assert.ok(orders.body.items.length >= 1);

  const users = await request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(users.status, 200);
  const demo = users.body.items.find((u: any) => u.email === 'demo@test.com');
  assert.ok(demo);

  const blocked = await request(app).put(`/api/users/${demo.id || demo._id}`).set('Authorization', `Bearer ${adminToken}`).send({ isBlocked: true });
  assert.equal(blocked.status, 200);

  const coupon = await request(app).post('/api/coupons').set('Authorization', `Bearer ${adminToken}`).send({ code: 'TEST15', discountType: 'percent', value: 15, isActive: true });
  assert.equal(coupon.status, 201);

  const coupons = await request(app).get('/api/coupons').set('Authorization', `Bearer ${adminToken}`);
  assert.ok(coupons.body.items.some((c: any) => c.code === 'TEST15'));

  const removed = await request(app).delete(`/api/coupons/${coupon.body.coupon._id}`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(removed.status, 200);
});