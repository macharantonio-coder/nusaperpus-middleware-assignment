import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { validateBody, validateIdParam } from '../middlewares/validate.middleware.js';
import { createCategorySchema, updateCategorySchema } from '../validators/category.validator.js';

const router = Router();

router.get('/', categoryController.getCategories);
router.get('/:id', validateIdParam, categoryController.getCategory);
router.post('/', validateBody(createCategorySchema), categoryController.createCategory);
router.put('/:id', validateIdParam, validateBody(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', validateIdParam, categoryController.deleteCategory);

export default router;