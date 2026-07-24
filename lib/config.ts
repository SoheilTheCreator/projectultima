// lib/config.ts
export const config = {
  API_BASE_URL: 'https://isoyek.com/ULT/API',
  LOGIN_PATH: '/login',
  DASHBOARD_PATH: '/dashboard',
};

// برای راحتی می‌تونی تابع کمکی بسازی
export const apiUrl = (endpoint: string) => `${config.API_BASE_URL}${endpoint}`;