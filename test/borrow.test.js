import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-automated-tests';
process.env.DATABASE_URL = 'file:./storage/test.db';
const { app } = await import('../src/app.js');
const { prisma } = await import('../src/lib/prisma.js');
let member, other, librarian, book;
const token = (user) => jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: String(user.id), expiresIn: '1h' });
before(async () => {
  await prisma.$connect();
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys=ON');
});
async function reset() {
  await prisma.loan.deleteMany(); await prisma.book.deleteMany(); await prisma.category.deleteMany(); await prisma.member.deleteMany();
  const hash = await bcrypt.hash('Password123!', 4);
  member = await prisma.member.create({ data: { name: 'Member A', email: 'a@test.local', passwordHash: hash, role: 'MEMBER' } });
  other = await prisma.member.create({ data: { name: 'Member B', email: 'b@test.local', passwordHash: hash, role: 'MEMBER' } });
  librarian = await prisma.member.create({ data: { name: 'Librarian', email: 'lib@test.local', passwordHash: hash, role: 'LIBRARIAN' } });
  book = await prisma.book.create({ data: { isbn: 'TEST-ISBN', title: 'Test Book', stock: 10 } });
}
beforeEach(reset);
after(async () => { await prisma.$disconnect(); });

test('201: authenticated member can borrow a book', async () => {
  const res = await request(app).post(`/api/books/${book.id}/borrow`).set('Authorization', `Bearer ${token(member)}`).send({});
  assert.equal(res.status, 201); assert.equal(res.body.data.memberId, member.id);
});

test('401: borrow without a token is rejected', async () => {
  const res = await request(app).post(`/api/books/${book.id}/borrow`).send({});
  assert.equal(res.status, 401);
});

test('403: member cannot borrow on behalf of another member', async () => {
  const res = await request(app).post(`/api/books/${book.id}/borrow`).set('Authorization', `Bearer ${token(member)}`).send({ memberId: other.id });
  assert.equal(res.status, 403);
});

test('404: borrowing a missing book returns not found', async () => {
  const res = await request(app).post('/api/books/99999/borrow').set('Authorization', `Bearer ${token(member)}`).send({});
  assert.equal(res.status, 404);
});

test('409: member with three unreturned loans cannot borrow a fourth', async () => {
  const books = await Promise.all([1,2,3,4].map((n) => prisma.book.create({ data: { isbn: `LOAN-${n}`, title: `Loan Book ${n}`, stock: 5 } })));
  for (const b of books.slice(0,3)) await prisma.loan.create({ data: { bookId: b.id, memberId: member.id } });
  const res = await request(app).post(`/api/books/${books[3].id}/borrow`).set('Authorization', `Bearer ${token(member)}`).send({});
  assert.equal(res.status, 409);
});

test('return endpoint rejects a different member with 403 and permits the owner', async () => {
  const loan = await prisma.loan.create({ data: { bookId: book.id, memberId: member.id } });
  const forbidden = await request(app).post(`/api/books/${loan.id}/return`).set('Authorization', `Bearer ${token(other)}`);
  assert.equal(forbidden.status, 403);
  const returned = await request(app).post(`/api/books/${loan.id}/return`).set('Authorization', `Bearer ${token(member)}`);
  assert.equal(returned.status, 200);
  assert.ok(returned.body.data.returnedAt);
  const refreshedBook = await prisma.book.findUnique({ where: { id: book.id } });
  assert.equal(refreshedBook.stock, 11);
});

test('librarian may return another member loan', async () => {
  const loan = await prisma.loan.create({ data: { bookId: book.id, memberId: member.id } });
  const res = await request(app).post(`/api/books/${loan.id}/return`).set('Authorization', `Bearer ${token(librarian)}`);
  assert.equal(res.status, 200);
});
