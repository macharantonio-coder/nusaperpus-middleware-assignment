import { Router } from 'express';
import { z } from 'zod';
import * as bookController from '../controllers/book.controller.js';
import * as loanController from '../controllers/loan.controller.js';
import { validateBody, validateIdParam } from '../middlewares/validate.middleware.js';
import { createBookSchema, updateBookSchema } from '../validators/book.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();
const borrowSchema = z.object({ memberId: z.number().int().positive().optional() }).default({});
router.get('/', bookController.getBooks);
router.get('/:id', validateIdParam, bookController.getBook);
router.post('/', validateBody(createBookSchema), bookController.createBook);
router.put('/:id', validateIdParam, validateBody(updateBookSchema), bookController.updateBook);
router.delete('/:id', validateIdParam, bookController.deleteBook);
router.post('/:id/borrow', authenticate, validateIdParam, validateBody(borrowSchema), (req, res, next) => {
  if (req.user.role !== 'LIBRARIAN' && req.body.memberId !== undefined) return next(Object.assign(new Error('Members cannot borrow on behalf of another member'), { statusCode: 403 }));
  next();
}, loanController.borrow);
router.post('/:id/return', authenticate, validateIdParam, loanController.returnLoan);
export default router;
