const DEFAULT_DEVELOPMENT_API_URL = 'http://localhost:3000';

function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, '');
}

const configuredApiUrl = import.meta.env.VITE_API_URL;
const apiUrl =
  configuredApiUrl ||
  (import.meta.env.DEV ? DEFAULT_DEVELOPMENT_API_URL : '');

export const env = {
  apiUrl: normalizeUrl(apiUrl),
  isApiConfigured: Boolean(apiUrl),

  appName: 'RSU Lecture Portal',

  appEnvironment: import.meta.env.MODE,

  isDevelopment: import.meta.env.DEV,

  isProduction: import.meta.env.PROD,
};
