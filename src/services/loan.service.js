import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const borrowBook = async (bookId, memberId) => prisma.$transaction(async (tx) => {
  const member = await tx.member.findUnique({ where: { id: memberId } });
  if (!member) throw new AppError('Member not found', 404);
  const activeLoans = await tx.loan.count({ where: { memberId, returnedAt: null } });
  if (activeLoans >= 3) throw new AppError('Loan limit reached: maximum 3 unreturned loans', 409);
  const changed = await tx.book.updateMany({ where: { id: bookId, stock: { gt: 0 } }, data: { stock: { decrement: 1 } } });
  if (!changed.count) {
    const exists = await tx.book.findUnique({ where: { id: bookId }, select: { id: true } });
    if (!exists) throw new AppError('Book not found', 404);
    throw new AppError('Book is out of stock', 409);
  }
  return tx.loan.create({ data: { bookId, memberId }, include: { book: true, member: { select: { id: true, name: true, email: true, role: true } } } });
});

export const returnBook = async (loanId, requester) => prisma.$transaction(async (tx) => {
  const loan = await tx.loan.findUnique({ where: { id: loanId }, include: { book: true } });
  if (!loan) throw new AppError('Loan not found', 404);
  if (requester.role !== 'LIBRARIAN' && loan.memberId !== requester.id) throw new AppError('You may only return your own loan', 403);
  if (loan.returnedAt) throw new AppError('This loan has already been returned', 409);
  const updated = await tx.loan.update({ where: { id: loanId }, data: { returnedAt: new Date() }, include: { book: true } });
  await tx.book.update({ where: { id: loan.bookId }, data: { stock: { increment: 1 } } });
  return updated;
});
