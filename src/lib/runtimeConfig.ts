const LOCAL_BACKEND_URL = "http://localhost:5000";
const DEFAULT_PRODUCTION_BACKEND_URL = "https://agrolink-ssii.onrender.com";

const stripTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const isPlaceholderUrl = (value?: string): boolean => {
  if (!value) return true;
  const trimmed = value.trim();
  return !trimmed || /your-backend(?:-domain)?\.(?:com|vercel\.app)/i.test(trimmed);
};

const pickConfiguredUrl = (...candidates: Array<string | undefined>): string => {
  for (const candidate of candidates) {
    if (!isPlaceholderUrl(candidate)) return candidate!.trim();
  }
  return "";
};

const normalizeApiBase = (value: string) => {
  const trimmed = stripTrailingSlash(value);
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
};

const normalizeSocketBase = (value: string) => {
  const trimmed = stripTrailingSlash(value);
  return trimmed.endsWith("/api") ? trimmed.slice(0, -4) : trimmed;
};

const getBrowserOrigin = () => {
  if (typeof window === "undefined") return "";
  return window.location.origin;
};

const isLocalOrigin = (origin: string) =>
  /^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/i.test(origin);

const isVercelOrigin = (origin: string) =>
  /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.vercel\.app$/i.test(origin);

const resolveBackendFallback = () => {
  const browserOrigin = getBrowserOrigin();
  if (browserOrigin && !isLocalOrigin(browserOrigin)) {
    if (isVercelOrigin(browserOrigin)) return DEFAULT_PRODUCTION_BACKEND_URL;
    return stripTrailingSlash(browserOrigin);
  }
  if (import.meta.env.PROD) return DEFAULT_PRODUCTION_BACKEND_URL;
  return LOCAL_BACKEND_URL;
};

type RuntimeEnv = {
  VITE_API_URL?: string;
  VITE_SERVER_URL?: string;
  PROD?: boolean;
};

export const resolveApiBaseUrl = (env: RuntimeEnv = import.meta.env as RuntimeEnv) => {
  const configured = pickConfiguredUrl(env.VITE_API_URL, env.VITE_SERVER_URL);
  return normalizeApiBase(configured || resolveBackendFallback());
};

export const resolveSocketBaseUrl = (env: RuntimeEnv = import.meta.env as RuntimeEnv) => {
  const configured = pickConfiguredUrl(env.VITE_SERVER_URL, env.VITE_API_URL);
  return normalizeSocketBase(configured || resolveBackendFallback());
};

// Render free-tier cold starts can take 30-45s after inactivity.
export const API_REQUEST_TIMEOUT_MS = 45000;
