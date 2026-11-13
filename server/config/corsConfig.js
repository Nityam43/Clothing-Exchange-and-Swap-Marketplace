/**
 * Shared CORS and Origin Validation Configuration
 * Supports Vercel frontend deployments, custom domains, and local development.
 */

const isOriginAllowed = (origin) => {
  // Allow requests with no origin (e.g. mobile apps, curl, server-to-server, Render health checks)
  if (!origin) return true;

  const cleanOrigin = origin.replace(/\/$/, '').toLowerCase();

  // Known Vercel frontend deployment URLs & local ports
  const defaultAllowed = [
    'https://clothing-exchange-8xlf0kzmc-nityams-projects-ce05cea5.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:5000'
  ];

  // Dynamically configured URLs from environment variable (supports comma-separated values)
  const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, '').toLowerCase())
    .filter(Boolean);

  const allowedSet = new Set([...defaultAllowed, ...envOrigins]);

  if (allowedSet.has(cleanOrigin)) return true;

  // Allow any Vercel deployment preview or production domain
  if (cleanOrigin.endsWith('.vercel.app')) return true;

  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked access from origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

module.exports = {
  isOriginAllowed,
  corsOptions,
};

