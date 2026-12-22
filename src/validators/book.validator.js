import { z } from 'zod';

export const createBookSchema = z.object({
  isbn: z.string().trim().min(5, 'ISBN must be at least 5 characters'),
  title: z.string().trim().min(1, 'Title is required'),
  stock: z.number().int().min(0).optional(),
  categoryId: z.number().int().positive().nullable().optional(),
});

export const updateBookSchema = z
  .object({
    isbn: z.string().trim().min(5).optional(),
    title: z.string().trim().min(1).optional(),
    stock: z.number().int().min(0).optional(),
    categoryId: z.number().int().positive().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required to update',
  });