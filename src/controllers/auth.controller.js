import * as authService from '../services/auth.service.js';
export const login = async (req, res, next) => {
  try { res.json({ success: true, message: 'Login successful', data: await authService.login(req.body) }); }
  catch (err) { next(err); }
};
