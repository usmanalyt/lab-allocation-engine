import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { assertAdminCredentialsConfigured } from './lib/config';

async function startServer() {
  assertAdminCredentialsConfigured();

  const [
    { default: authRoutes },
    { default: assetRoutes },
    { default: requestRoutes },
    { default: userRoutes },
    { default: notificationRoutes },
    { default: ssoRoutes },
    { disconnectDatabase },
    { errorHandler, notFound },
    { startCronJobs },
  ] = await Promise.all([
    import('./routes/auth'),
    import('./routes/assets'),
    import('./routes/requests'),
    import('./routes/users'),
    import('./routes/notifications'),
    import('./routes/sso'),
    import('./lib/prisma'),
    import('./middleware/errors'),
    import('./jobs/cron'),
  ]);

  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(hpp());
  app.use(morgan('combined'));

  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });
  app.use('/api', globalLimiter);

  startCronJobs();

  const configuredOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const LOCAL_NETWORK_ORIGIN =
    /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/;

  app.use(cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin?.replace(/\/+$/, '');
      if (
        !normalizedOrigin ||
        LOCAL_NETWORK_ORIGIN.test(normalizedOrigin) ||
        normalizedOrigin.endsWith('.vercel.app') ||
        configuredOrigins.includes(normalizedOrigin)
      ) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/auth/sso', ssoRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/assets', assetRoutes);
  app.use('/api/requests', requestRoutes);
  app.use(notFound);
  app.use(errorHandler);

  const port = Number(process.env.PORT) || 4000;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Lab allocation engine online at port ${port}`);
  });

  async function shutdown() {
    server.close();
    await disconnectDatabase();
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer().catch(error => {
  console.error('Server startup failed:', error);
  process.exitCode = 1;
});
