import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { validateBody, validateIdParam } from '../middlewares/validate.middleware.js';
import { createUserSchema, updateUserSchema } from '../validators/user.validator.js';

const router = Router();

router.get('/', userController.getUsers);
router.get('/:id', validateIdParam, userController.getUser);
router.post('/', validateBody(createUserSchema), userController.createUser);
router.put('/:id', validateIdParam, validateBody(updateUserSchema), userController.updateUser);
router.delete('/:id', validateIdParam, userController.deleteUser);

export default router;