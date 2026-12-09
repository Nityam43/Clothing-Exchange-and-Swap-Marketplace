const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Swap = require('../models/Swap');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Report = require('../models/Report');
const { calculateValue, detectBrandTier } = require('../services/valueCalculator');

let mongoServer;

// ─── Test State ───────────────────────────────────────────────
let userAToken, userBToken, adminToken;
let userA, userB, adminUser;
let listingA, listingB;
let swapId;

const extractToken = (res) => {
  const cookies = res.headers['set-cookie'];
  if (!cookies) return null;
  const raw = Array.isArray(cookies) ? cookies : [cookies];
  const tokenCookie = raw.find(c => c.startsWith('token='));
  return tokenCookie ? tokenCookie.split(';')[0].replace('token=', '') : null;
};

const authGet = (url, token) => request(app).get(url).set('Cookie', `token=${token}`);
const authPost = (url, token) => request(app).post(url).set('Cookie', `token=${token}`);
const authPatch = (url, token) => request(app).patch(url).set('Cookie', `token=${token}`);
const authPut = (url, token) => request(app).put(url).set('Cookie', `token=${token}`);
const authDelete = (url, token) => request(app).delete(url).set('Cookie', `token=${token}`);

// ─── Setup & Teardown ─────────────────────────────────────────
before(async () => {
  // Always use an isolated in-memory MongoDB server unless explicit TEST_MONGODB_URI is configured
  if (process.env.TEST_MONGODB_URI) {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
  } else {
    const localMongod = 'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe';
    const opts = fs.existsSync(localMongod)
      ? { binary: { systemBinary: localMongod } }
      : {};
    mongoServer = await MongoMemoryServer.create(opts);
    await mongoose.connect(mongoServer.getUri());
  }
  await User.deleteMany();
  await Listing.deleteMany();
  await Swap.deleteMany();
  await Message.deleteMany();
  await Notification.deleteMany();
  await Report.deleteMany();
  console.log('✓ Isolated test database connected and cleaned for testing');
});

after(async () => {
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
  console.log('✓ Test database connection closed');
});

// ═══════════════════════════════════════════════════════════════
// 1. AUTH TESTS
// ═══════════════════════════════════════════════════════════════
describe('Auth APIs', () => {

  it('POST /api/auth/register — Register User A (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User A', email: 'usera@test.com', password: 'password123',
      city: 'Mumbai', state: 'MH',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'usera@test.com');
    userAToken = extractToken(res);
    userA = res.body.data.user;
  });

  it('POST /api/auth/register — Register User B (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User B', email: 'userb@test.com', password: 'password123',
      city: 'Pune', state: 'MH',
    });
    assert.equal(res.status, 201);
    userBToken = extractToken(res);
    userB = res.body.data.user;
  });

  it('POST /api/auth/register — Register Admin via model', async () => {
    await User.create({
      name: 'Admin', email: 'admin@test.com', password: 'password123',
      role: 'ADMIN', city: 'Delhi', state: 'DL',
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com', password: 'password123',
    });
    assert.equal(res.status, 200);
    adminToken = extractToken(res);
    adminUser = res.body.data.user;
  });

  it('POST /api/auth/register — Reject duplicate email (409)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup', email: 'usera@test.com', password: 'password123',
      city: 'Mumbai', state: 'MH',
    });
    assert.equal(res.status, 409);
  });

  it('POST /api/auth/login — Correct credentials (200)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'usera@test.com', password: 'password123',
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    userAToken = extractToken(res);
  });

  it('POST /api/auth/login — Wrong password (401)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'usera@test.com', password: 'wrong',
    });
    assert.equal(res.status, 401);
  });

  it('GET /api/auth/me — Authenticated (200)', async () => {
    const res = await authGet('/api/auth/me', userAToken);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, 'usera@test.com');
  });

  it('GET /api/auth/me — No token (401)', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/logout (200)', async () => {
    const res = await request(app).post('/api/auth/logout');
    assert.equal(res.status, 200);
  });
});

// ═══════════════════════════════════════════════════════════════
// 2. LISTING TESTS
// ═══════════════════════════════════════════════════════════════
describe('Listing APIs', () => {

  it('POST /api/listings — Create listing A for User A (201)', async () => {
    const res = await authPost('/api/listings', userAToken)
      .field('title', 'Nike Hoodie')
      .field('description', 'A cozy hoodie in good condition')
      .field('category', 'Hoodie')
      .field('brand', 'Nike')
      .field('size', 'M')
      .field('condition', 'Good')
      .field('estimatedValue', '1200');
    assert.equal(res.status, 201);
    assert.equal(res.body.data.listing.title, 'Nike Hoodie');
    listingA = res.body.data.listing;
  });

  it('POST /api/listings — Create listing B for User B (201)', async () => {
    const res = await authPost('/api/listings', userBToken)
      .field('title', 'Adidas Sneakers')
      .field('description', 'Size 10 running shoes')
      .field('category', 'Shoes')
      .field('brand', 'Adidas')
      .field('size', 'L')
      .field('condition', 'Like New')
      .field('estimatedValue', '1500');
    assert.equal(res.status, 201);
    listingB = res.body.data.listing;
  });

  it('POST /api/listings — No auth (401)', async () => {
    const res = await request(app).post('/api/listings').send({ title: 'x' });
    assert.equal(res.status, 401);
  });

  it('GET /api/listings — List all (200)', async () => {
    const res = await request(app).get('/api/listings');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.listings.length >= 2);
  });

  it('GET /api/listings?search=Nike — Search (200)', async () => {
    const res = await request(app).get('/api/listings?search=Nike');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.listings.some(l => l.title.includes('Nike')));
  });

  it('GET /api/listings?category=Hoodie — Filter (200)', async () => {
    const res = await request(app).get('/api/listings?category=Hoodie');
    assert.equal(res.status, 200);
    for (const l of res.body.data.listings) {
      assert.equal(l.category, 'Hoodie');
    }
  });

  it('GET /api/listings/:id — Detail (200)', async () => {
    const res = await request(app).get(`/api/listings/${listingA._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.listing._id, listingA._id);
  });

  it('PUT /api/listings/:id — Owner can edit (200)', async () => {
    const res = await authPut(`/api/listings/${listingA._id}`, userAToken)
      .field('title', 'Nike Hoodie Updated')
      .field('description', 'Updated desc')
      .field('category', 'Hoodie')
      .field('brand', 'Nike')
      .field('size', 'M')
      .field('condition', 'Good');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.listing.title, 'Nike Hoodie Updated');
  });

  it('PUT /api/listings/:id — IDOR: non-owner blocked (403)', async () => {
    const res = await authPut(`/api/listings/${listingA._id}`, userBToken)
      .field('title', 'Hijacked');
    assert.equal(res.status, 403);
  });

  it('DELETE /api/listings/:id — IDOR: non-owner blocked (403)', async () => {
    const res = await authDelete(`/api/listings/${listingA._id}`, userBToken);
    assert.equal(res.status, 403);
  });
});

// ═══════════════════════════════════════════════════════════════
// 3. SWAP LIFECYCLE TESTS (FSM + ACID)
// ═══════════════════════════════════════════════════════════════
describe('Swap Lifecycle APIs', () => {

  it('POST /api/swaps — Create swap request (201)', async () => {
    const res = await authPost('/api/swaps', userBToken).send({
      offeredItemId: listingB._id,
      requestedItemId: listingA._id,
      message: 'Would love to swap!',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.swap.status, 'PENDING');
    swapId = res.body.data.swap._id;
  });

  it('POST /api/swaps — Self-swap blocked (400/403)', async () => {
    const res = await authPost('/api/swaps', userAToken).send({
      offeredItemId: listingA._id,
      requestedItemId: listingA._id,
    });
    assert.ok([400, 403].includes(res.status));
  });

  it('POST /api/swaps — Duplicate active request blocked (409)', async () => {
    const res = await authPost('/api/swaps', userBToken).send({
      offeredItemId: listingB._id,
      requestedItemId: listingA._id,
    });
    assert.equal(res.status, 409);
  });

  it('GET /api/swaps — My swaps (200)', async () => {
    const res = await authGet('/api/swaps', userBToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.swaps.length >= 1);
  });

  it('GET /api/swaps/:id — Detail + fairness (200)', async () => {
    const res = await authGet(`/api/swaps/${swapId}`, userBToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.fairness !== undefined);
  });

  it('GET /api/swaps/:id — IDOR: third party blocked (403)', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'User C', email: 'userc@test.com', password: 'password123',
      city: 'Surat', state: 'GJ',
    });
    const cToken = extractToken(reg);
    const res = await authGet(`/api/swaps/${swapId}`, cToken);
    assert.equal(res.status, 403);
  });

  it('PATCH /api/swaps/:id/reject — Requester cannot reject (403)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/reject`, userBToken);
    assert.equal(res.status, 403);
  });

  it('PATCH /api/swaps/:id/accept — Requester cannot accept (403)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/accept`, userBToken);
    assert.equal(res.status, 403);
  });

  it('PATCH /api/swaps/:id/accept — Receiver accepts with ACID (200)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/accept`, userAToken);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.swap.status, 'ACCEPTED');
  });

  it('Both listings locked to PENDING_SWAP', async () => {
    const a = await Listing.findById(listingA._id);
    const b = await Listing.findById(listingB._id);
    assert.equal(a.status, 'PENDING_SWAP');
    assert.equal(b.status, 'PENDING_SWAP');
  });

  it('PATCH /api/swaps/:id/accept — Already accepted (409)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/accept`, userAToken);
    assert.equal(res.status, 409);
  });

  it('PATCH /api/swaps/:id/complete — Complete swap with ACID (200)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/complete`, userAToken);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.swap.status, 'COMPLETED');
  });

  it('Both listings become SWAPPED', async () => {
    const a = await Listing.findById(listingA._id);
    const b = await Listing.findById(listingB._id);
    assert.equal(a.status, 'SWAPPED');
    assert.equal(b.status, 'SWAPPED');
  });

  it('PATCH /api/swaps/:id/complete — Already completed (409)', async () => {
    const res = await authPatch(`/api/swaps/${swapId}/complete`, userAToken);
    assert.equal(res.status, 409);
  });

  it('POST /api/swaps — SWAPPED items rejected (409)', async () => {
    const res = await authPost('/api/swaps', userBToken).send({
      offeredItemId: listingB._id,
      requestedItemId: listingA._id,
    });
    assert.equal(res.status, 409);
  });
});

// ═══════════════════════════════════════════════════════════════
// 4. CHAT / MESSAGE TESTS
// ═══════════════════════════════════════════════════════════════
describe('Chat APIs', () => {
  let chatListingA, chatListingB, chatSwapId;

  it('Setup chat listings and swap', async () => {
    const resA = await authPost('/api/listings', userAToken)
      .field('title', 'Chat Item A')
      .field('description', 'Chat Item A Description')
      .field('category', 'Accessories')
      .field('brand', 'Generic')
      .field('size', 'Free Size')
      .field('condition', 'Good')
      .field('estimatedValue', '100');
    chatListingA = resA.body.data.listing;

    const resB = await authPost('/api/listings', userBToken)
      .field('title', 'Chat Item B')
      .field('description', 'Chat Item B Description')
      .field('category', 'Accessories')
      .field('brand', 'Generic')
      .field('size', 'Free Size')
      .field('condition', 'Good')
      .field('estimatedValue', '100');
    chatListingB = resB.body.data.listing;

    const resSwap = await authPost('/api/swaps', userBToken).send({
      offeredItemId: chatListingB._id,
      requestedItemId: chatListingA._id,
    });
    chatSwapId = resSwap.body.data.swap._id;
  });

  it('POST /api/swaps/:id/messages — Send message (201)', async () => {
    const res = await authPost(`/api/swaps/${chatSwapId}/messages`, userAToken)
      .send({ message: 'Ready for pickup?' });
    assert.equal(res.status, 201);
    assert.ok(res.body.data.message.message.includes('Ready for pickup'));
  });

  it('GET /api/swaps/:id/messages — Get messages (200)', async () => {
    const res = await authGet(`/api/swaps/${chatSwapId}/messages`, userBToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.messages.length >= 1);
  });

  it('GET /api/swaps/:id/messages — IDOR: third party blocked (403)', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'userc@test.com', password: 'password123',
    });
    const cToken = extractToken(loginRes);
    const res = await authGet(`/api/swaps/${chatSwapId}/messages`, cToken);
    assert.equal(res.status, 403);
  });
});

// ═══════════════════════════════════════════════════════════════
// 5. NOTIFICATION TESTS
// ═══════════════════════════════════════════════════════════════
describe('Notification APIs', () => {

  it('GET /api/notifications (200)', async () => {
    const res = await authGet('/api/notifications', userAToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.notifications !== undefined);
  });

  it('PATCH /api/notifications/read-all (200)', async () => {
    const res = await authPatch('/api/notifications/read-all', userAToken);
    assert.equal(res.status, 200);
  });
});

// ═══════════════════════════════════════════════════════════════
// 6. USER PROFILE TESTS
// ═══════════════════════════════════════════════════════════════
describe('User APIs', () => {

  it('GET /api/users/:id — Public profile, no password (200)', async () => {
    const res = await request(app).get(`/api/users/${userA._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.name, 'Test User A');
    assert.equal(res.body.data.user.password, undefined);
  });

  it('GET /api/users/me/listings (200)', async () => {
    const res = await authGet('/api/users/me/listings', userAToken);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data.listings));
  });

  it('GET /api/users/me/swaps (200)', async () => {
    const res = await authGet('/api/users/me/swaps', userAToken);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data.swaps));
  });
});

// ═══════════════════════════════════════════════════════════════
// 7. ADMIN TESTS
// ═══════════════════════════════════════════════════════════════
describe('Admin APIs', () => {

  it('GET /api/admin/dashboard — Admin OK (200)', async () => {
    const res = await authGet('/api/admin/dashboard', adminToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.stats !== undefined);
  });

  it('GET /api/admin/dashboard — Normal user blocked (403)', async () => {
    const res = await authGet('/api/admin/dashboard', userAToken);
    assert.equal(res.status, 403);
  });

  it('GET /api/admin/users (200)', async () => {
    const res = await authGet('/api/admin/users', adminToken);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.users.length >= 3);
  });

  it('PATCH /api/admin/users/:id/suspend (200)', async () => {
    const res = await authPatch(`/api/admin/users/${userB._id}/suspend`, adminToken);
    assert.equal(res.status, 200);
    const u = await User.findById(userB._id);
    assert.equal(u.isActive, false);
  });

  it('PATCH /api/admin/users/:id/activate (200)', async () => {
    const res = await authPatch(`/api/admin/users/${userB._id}/activate`, adminToken);
    assert.equal(res.status, 200);
    const u = await User.findById(userB._id);
    assert.equal(u.isActive, true);
  });

  it('GET /api/admin/listings (200)', async () => {
    const res = await authGet('/api/admin/listings', adminToken);
    assert.equal(res.status, 200);
  });

  it('GET /api/admin/swaps (200)', async () => {
    const res = await authGet('/api/admin/swaps', adminToken);
    assert.equal(res.status, 200);
  });

  it('GET /api/admin/reports (200)', async () => {
    const res = await authGet('/api/admin/reports', adminToken);
    assert.equal(res.status, 200);
  });
});

// ═══════════════════════════════════════════════════════════════
// 8. HEALTH & 404
// ═══════════════════════════════════════════════════════════════
describe('Health', () => {

  it('GET /api/health — OK (200)', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('GET /api/nonexistent — 404', async () => {
    const res = await request(app).get('/api/nonexistent');
    assert.equal(res.status, 404);
  });
});

// ═══════════════════════════════════════════════════════════════
// 9. INDIAN SUBCONTINENT SCOPING & INR VALUATION ENGINE TESTS
// ═══════════════════════════════════════════════════════════════
describe('Indian Subcontinent & INR Valuation', () => {

  it('Value Calculator — Produces realistic INR values rounded to nearest ₹10', () => {
    const tee = calculateValue('T-Shirt', 'Uniqlo', 'New');
    assert.equal(tee, 330);
    assert.equal(tee % 10, 0);

    const jacket = calculateValue('Jacket', 'Zara', 'Like New');
    assert.equal(jacket, 1110);
    assert.equal(jacket % 10, 0);

    const kurta = calculateValue('Shirt', 'Fabindia', 'New');
    assert.equal(detectBrandTier('Fabindia'), 'Premium');
    assert.equal(kurta, 520);

    const bridal = calculateValue('Dress', 'Sabyasachi', 'New');
    assert.equal(detectBrandTier('Sabyasachi'), 'Luxury');
    assert.equal(bridal, 1440);
  });

  it('POST /api/auth/register — Rejects registration outside Indian Subcontinent (422)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Overseas User',
      email: 'overseas@test.com',
      password: 'password123',
      city: 'New York',
      state: 'NY',
      country: 'United States',
    });
    assert.equal(res.status, 422);
  });

  it('POST /api/auth/register — Allows Nepal / South Asian registration (201)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Nepal',
      email: 'aarav.np@test.com',
      password: 'password123',
      city: 'Kathmandu',
      state: 'Bagmati',
      country: 'Nepal',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.country, 'Nepal');
  });

  it('POST /api/listings — Rejects listing creation outside Indian Subcontinent (422)', async () => {
    const res = await authPost('/api/listings', userAToken)
      .field('title', 'London Trench')
      .field('description', 'Rain jacket listed from UK')
      .field('category', 'Jacket')
      .field('brand', 'Burberry')
      .field('size', 'M')
      .field('condition', 'Good')
      .field('country', 'United Kingdom');
    assert.equal(res.status, 422);
  });
});
