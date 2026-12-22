import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const getAllBooks = async () => {
  return prisma.book.findMany({
    include: { category: true },
    orderBy: { id: 'asc' },
  });
};

export const getBookById = async (id) => {
  const book = await prisma.book.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!book) throw new AppError('Book not found', 404);
  return book;
};

export const createBook = async (data) => {
  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new AppError('Category not found', 404);
  }
  return prisma.book.create({
    data,
    include: { category: true },
  });
};

export const updateBook = async (id, data) => {
  await getBookById(id);
  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new AppError('Category not found', 404);
  }
  return prisma.book.update({
    where: { id },
    data,
    include: { category: true },
  });
};

export const deleteBook = async (id) => {
  await getBookById(id);
  return prisma.book.delete({ where: { id } });
};