import 'dotenv/config';
import express from 'express';
import routes from './routes/index.js';
import { maintenanceMode } from './middlewares/maintenance.middleware.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';

export const app = express();
app.use(maintenanceMode());
app.use(express.json({ limit: '100kb' }));
app.get('/health', (req, res) => res.status(200).json({ success: true, status: 'healthy' }));
app.get('/', (req, res) => res.json({ success: true, message: 'Prisma REST API is running' }));
app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}
