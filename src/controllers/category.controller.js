import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/response.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories();
    sendSuccess(res, 200, 'Categories retrieved successfully', categories);
  } catch (err) {
    next(err);
  }
};

export const getCategory = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    sendSuccess(res, 200, 'Category retrieved successfully', category);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);
    sendSuccess(res, 201, 'Category created successfully', category);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body);
    sendSuccess(res, 200, 'Category updated successfully', category);
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await categoryService.deleteCategory(req.params.id);
    sendSuccess(res, 200, 'Category deleted successfully', category);
  } catch (err) {
    next(err);
  }
};