/**
 * Global API URL and Socket endpoint configuration
 * Priority:
 * 1. Explicit import.meta.env.VITE_API_URL if configured
 * 2. Production fallback to Render backend if running on Vercel/production domain
 * 3. Localhost fallback (port 5000) for local development
 */
export const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }

  // When loaded in a browser on Vercel or any remote domain, default to the deployed Render backend
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return 'https://clothing-exchange-and-swap-marketplace.onrender.com';
  }

  return 'http://localhost:5000';
};

