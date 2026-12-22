import * as bookService from '../services/book.service.js';
import { sendSuccess } from '../utils/response.js';

export const getBooks = async (req, res, next) => {
  try {
    const books = await bookService.getAllBooks();
    sendSuccess(res, 200, 'Books retrieved successfully', books);
  } catch (err) {
    next(err);
  }
};

export const getBook = async (req, res, next) => {
  try {
    const book = await bookService.getBookById(req.params.id);
    sendSuccess(res, 200, 'Book retrieved successfully', book);
  } catch (err) {
    next(err);
  }
};

export const createBook = async (req, res, next) => {
  try {
    const book = await bookService.createBook(req.body);
    sendSuccess(res, 201, 'Book created successfully', book);
  } catch (err) {
    next(err);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    sendSuccess(res, 200, 'Book updated successfully', book);
  } catch (err) {
    next(err);
  }
};

export const deleteBook = async (req, res, next) => {
  try {
    const book = await bookService.deleteBook(req.params.id);
    sendSuccess(res, 200, 'Book deleted successfully', book);
  } catch (err) {
    next(err);
  }
};