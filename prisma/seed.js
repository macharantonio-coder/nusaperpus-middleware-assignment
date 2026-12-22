import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
try {
  const hash = await bcrypt.hash('Password123!', 10);
  await prisma.member.upsert({ where: { email: 'member1@nusaperpus.test' }, update: {}, create: { name: 'Test Member One', email: 'member1@nusaperpus.test', passwordHash: hash, role: 'MEMBER' } });
  await prisma.member.upsert({ where: { email: 'member2@nusaperpus.test' }, update: {}, create: { name: 'Test Member Two', email: 'member2@nusaperpus.test', passwordHash: hash, role: 'MEMBER' } });
  await prisma.member.upsert({ where: { email: 'librarian@nusaperpus.test' }, update: {}, create: { name: 'Test Librarian', email: 'librarian@nusaperpus.test', passwordHash: hash, role: 'LIBRARIAN' } });
  const category = await prisma.category.upsert({ where: { name: 'Programming' }, update: {}, create: { name: 'Programming' } });
  await prisma.book.upsert({ where: { isbn: '9780132350884' }, update: {}, create: { isbn: '9780132350884', title: 'Clean Code', stock: 10, categoryId: category.id } });
  console.log('Seed completed. Test accounts: member1@nusaperpus.test, member2@nusaperpus.test, librarian@nusaperpus.test (password: Password123!)');
} finally { await prisma.$disconnect(); }
