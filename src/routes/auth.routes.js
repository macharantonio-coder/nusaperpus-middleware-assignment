import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middlewares/validate.middleware.js';
import { login } from '../controllers/auth.controller.js';
const router = Router();
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
router.post('/login', validateBody(loginSchema), login);
export default router;
