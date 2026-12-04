import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import orderRoutes from './routes/orders.js';
import productRoutes from './routes/products.js';
import authRoutes from './routes/auth.js';
import uploadRoutes from './routes/uploads.js';
import settingsRoutes from './routes/settings.js';

const app = express();
const normalizeOrigin = (value) => {
  try { return new URL(value).origin; } catch { return String(value || '').trim().replace(/\\/$/, ''); }
};
const allowedOrigins = (process.env.CLIENT_URL || 'https://client-five-zeta-95.vercel.app,http://localhost:5173')
  .split(',').map(normalizeOrigin).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({ ok: true, service: 'Frame Fusion API', database: 'connected', provider: 'Neon PostgreSQL' });
  } catch (error) {
    console.error('Neon database health check failed:', error.message);
    res.status(503).json({
      ok: false,
      service: 'Frame Fusion API',
      database: 'not connected',
      provider: 'Neon PostgreSQL',
      message: 'Database connection failed. Check DATABASE_URL in the backend Vercel project and verify the Neon database is active.'
    });
  }
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Neon database connection failed:', error.message);
    res.status(503).json({ message: 'Database unavailable. Check the backend DATABASE_URL configuration.' });
  }
});

app.use('/api/uploads', uploadRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
