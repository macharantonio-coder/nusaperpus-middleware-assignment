import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const getAllCategories = async () => {
  return prisma.category.findMany({
    include: { books: true },
    orderBy: { id: 'asc' },
  });
};

export const getCategoryById = async (id) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { books: true },
  });
  if (!category) throw new AppError('Category not found', 404);
  return category;
};

export const createCategory = async ({ name }) => {
  return prisma.category.create({ data: { name } });
};

export const updateCategory = async (id, { name }) => {
  await getCategoryById(id);
  return prisma.category.update({ where: { id }, data: { name } });
};

export const deleteCategory = async (id) => {
  await getCategoryById(id);
  return prisma.category.delete({ where: { id } });
};