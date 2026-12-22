import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export const login = async ({ email, password }) => {
  const member = await prisma.member.findUnique({ where: { email } });
  const valid = member && await bcrypt.compare(password, member.passwordHash);
  if (!valid) throw new AppError('Wrong email or password', 401);
  const token = jwt.sign({ role: member.role }, process.env.JWT_SECRET, { subject: String(member.id), expiresIn: '2h' });
  return { token, user: { id: member.id, name: member.name, email: member.email, role: member.role } };
};
