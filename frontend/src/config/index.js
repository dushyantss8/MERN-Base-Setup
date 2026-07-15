const config = {
  appName: import.meta.env.VITE_APP_NAME || 'ApexForge',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  clientUrl: import.meta.env.VITE_CLIENT_URL || 'http://localhost:5173',
  isDev: import.meta.env.DEV,
};

export default config;
