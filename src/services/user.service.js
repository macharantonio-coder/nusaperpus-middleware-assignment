import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

const userSelect = {
  id: true,
  username: true,
  phone: true,
};

export const getAllUsers = async () => {
  return prisma.user.findMany({ select: userSelect, orderBy: { id: 'asc' } });
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const createUser = async ({ username, password, phone }) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { username, password: hashedPassword, phone },
    select: userSelect,
  });
};

export const updateUser = async (id, data) => {
  await getUserById(id);
  const updateData = { ...data };
  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }
  return prisma.user.update({
    where: { id },
    data: updateData,
    select: userSelect,
  });
};

export const deleteUser = async (id) => {
  await getUserById(id);
  return prisma.user.delete({ where: { id }, select: userSelect });
};