import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/auth.js';
import awardRoutes from './routes/awards.js';
import nominationRoutes from './routes/nominations.js';
import adminRoutes from './routes/admin.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'OCAI Awards 2026 API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/awards', awardRoutes);
app.use('/api/nominations', nominationRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

app.use(errorHandler);

export default app;
