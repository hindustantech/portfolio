export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production-min-32-chars-long';
export const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/terminal-portfolio';
export const API_KEY = process.env.API_KEY || 'dev-api-key-change-in-production';
export const PORT = process.env.PORT || 3000;

// Number of reverse-proxy hops in front of the app (nginx/Caddy/Heroku/Render...).
// 1 means "trust the immediate proxy that sets X-Forwarded-For".
// Set TRUST_PROXY=false (or 0) when the app is reachable directly.
export const TRUST_PROXY = (() => {
  const raw = (process.env.TRUST_PROXY ?? '1').trim();
  if (raw === '' || raw === 'false' || raw === '0') return false;
  if (raw === 'true') return true;
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw; // e.g. "loopback" or a comma-separated subnet list
})();