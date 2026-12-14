import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import menuItemsRouter from './routes/menuItems';
import ordersRouter from './routes/orders';
import analyticsRouter from './routes/analytics';
import { db } from './db/connection';
import { isSupabaseConfigured } from './db/supabase';

const app = express();
const PORT = Number(process.env.PORT) || 5174;
const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

// Standard Middlewares
app.use(
  cors({
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Brew & Bite Ordering API',
    project: 'brew-and-bite-fullstack',
    supabaseConfigured: isSupabaseConfigured,
  });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Brew & Bite Ordering API',
    project: 'brew-and-bite-fullstack',
    supabaseConfigured: isSupabaseConfigured,
  });
});

// Categories helper route
app.get('/api/categories', (_req: Request, res: Response) => {
  const categories = db.getCategories();
  res.json({
    success: true,
    data: categories,
  });
});

// Feature Routes
app.use('/api/menu-items', menuItemsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/analytics', analyticsRouter);

// 404 Route Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Central Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

// Start server if executed directly
if (process.env.NODE_ENV !== 'test') {
  // Render requires the service to bind to all interfaces; local development
  // stays on IPv4 loopback to match the Vite proxy and health probe.
  app.listen(PORT, HOST, () => {
    console.log(`☕ Brew & Bite API server running on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
    console.log(`   Menu items:   http://localhost:${PORT}/api/menu-items`);
    console.log(`   Orders:       http://localhost:${PORT}/api/orders`);
  });
}

export default app;

