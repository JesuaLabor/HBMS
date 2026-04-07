import 'express-async-errors';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { Server as SocketServer } from 'socket.io';

import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { apiRateLimiter, authRateLimiter } from './middleware/rateLimit';
import { initSocket } from './socket';
import { initScheduler } from './services/scheduler.service';
import { logger } from './config/logger';

// ── Routes ────────────────────────────────────────────────────────────────────
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import propertyRoutes from './routes/property.routes';
import roomRoutes from './routes/room.routes';
import tenantRoutes from './routes/tenant.routes';
import paymentRoutes from './routes/payment.routes';
import maintenanceRoutes from './routes/maintenance.routes';
import announcementRoutes from './routes/announcement.routes';
import messageRoutes from './routes/message.routes';
import webhookRoutes from './routes/webhook.routes';

const app = express();
const httpServer = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new SocketServer(httpServer, {
  cors: { origin: env.CORS_ORIGIN, credentials: true },
});
initSocket(io);
app.set('io', io);

// ── Core Middleware ────────────────────────────────────────────────────────────
app.use(helmet());
app.use(compression());
app.use(apiRateLimiter);
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── HTTPS Enforcer (Production) ───────────────────────────────────────────────
if (env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(`https://${req.hostname}${req.url}`);
    }
    next();
  });
}

// Raw body for PayMongo webhooks (must be before express.json)
app.use('/api/webhooks', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'HBMS API is running 🚀', timestamp: new Date().toISOString() });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/webhooks', webhookRoutes);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 HBMS API running on http://localhost:${env.PORT}`);
    logger.info(`📡 Socket.io ready`);
    logger.info(`🌍 Environment: ${env.NODE_ENV}`);
    
    // Initialize cron jobs
    initScheduler();
  });
}

export { app, io };
