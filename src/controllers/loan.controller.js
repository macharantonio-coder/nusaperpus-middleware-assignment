import * as loanService from '../services/loan.service.js';
export const borrow = async (req, res, next) => {
  try {
    const memberId = req.user.role === 'LIBRARIAN' ? (req.body.memberId ?? req.user.id) : req.user.id;
    const loan = await loanService.borrowBook(Number(req.params.id), memberId);
    res.status(201).json({ success: true, message: 'Book borrowed successfully', data: loan });
  } catch (err) { next(err); }
};
export const returnLoan = async (req, res, next) => {
  try {
    const loan = await loanService.returnBook(Number(req.params.id), req.user);
    res.status(200).json({ success: true, message: 'Book returned successfully', data: loan });
  } catch (err) { next(err); }
};
