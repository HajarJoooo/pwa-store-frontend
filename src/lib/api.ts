import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios';

// نستخدم /api/v1 دائماً (عبر Vite Proxy محلياً و Vercel Rewrites في الإنتاج) لتفادي حظر الـ CORS
export const API_BASE_URL = '/api/v1';

const CACHE_TTL_MS = 3 * 60 * 1000; // 3 دقائق
const memoryCache = new Map<string, { data: any; ts: number }>();

const CACHEABLE_PREFIXES = [
  '/pwas',
  '/categories',
  '/favorites',
  '/me/installations',
  '/notifications',
];

function buildCacheKey(url?: string, params?: Record<string, any>): string {
  const cleanUrl = url || '';
  if (!params || Object.keys(params).length === 0) return cleanUrl;
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${encodeURIComponent(String(params[k]))}`)
    .join('&');
  return `${cleanUrl}?${sorted}`;
}

function isCacheable(url?: string): boolean {
  if (!url) return false;
  return CACHEABLE_PREFIXES.some((prefix) => url.startsWith(prefix));
}

export function clearApiCache(prefix?: string): void {
  if (!prefix) {
    memoryCache.clear();
    return;
  }
  for (const key of memoryCache.keys()) {
    if (key.startsWith(prefix)) {
      memoryCache.delete(key);
    }
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// إرفاق الـ Bearer Token تلقائياً إذا كان مسجلاً
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('pwa_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// مسح الكاش ذكياً عند أي عملية تعديل وتصفير الجلسة عند 401
apiClient.interceptors.response.use(
  (response) => {
    const method = (response.config.method || 'get').toLowerCase();
    if (method !== 'get') {
      const url = response.config.url || '';
      if (url.includes('auth')) clearApiCache();
      else if (url.includes('favorite')) clearApiCache('/favorites');
      else if (url.includes('install')) clearApiCache('/me/installations');
      else if (url.includes('notification')) clearApiCache('/notifications');
      else if (url.includes('review') || url.includes('pwa')) clearApiCache('/pwas');
      else if (url.includes('categor')) clearApiCache('/categories');
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pwa_token');
      localStorage.removeItem('pwa_user');
      clearApiCache();
    }
    return Promise.reject(error);
  }
);

// تغليف دالة get لتقديم البيانات المخزنة فوراً وتحديثها في الخلفية عند الحاجة
const rawGet = apiClient.get.bind(apiClient);
apiClient.get = function cachedGet<T = any, R = AxiosResponse<T>, D = any>(
  url: string,
  config?: AxiosRequestConfig<D> & { bypassCache?: boolean }
): Promise<R> {
  if (config?.bypassCache || !isCacheable(url)) {
    return rawGet<T, R, D>(url, config);
  }

  const key = buildCacheKey(url, config?.params);
  const now = Date.now();
  let cached = memoryCache.get(key);

  if (!cached) {
    try {
      const rawSession = sessionStorage.getItem(`pwa_cache:${key}`);
      if (rawSession) {
        const parsed = JSON.parse(rawSession);
        if (parsed && now - parsed.ts < CACHE_TTL_MS) {
          cached = parsed;
          memoryCache.set(key, parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  if (cached && now - cached.ts < CACHE_TTL_MS) {
    const fakeResponse = {
      data: cached.data,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: config || {},
    } as unknown as R;

    // تحديث صامت في الخلفية إذا مضى أكثر من 45 ثانية
    if (now - cached.ts > 45_000) {
      rawGet<T, AxiosResponse<T>, D>(url, config)
        .then((res) => {
          const entry = { data: res.data, ts: Date.now() };
          memoryCache.set(key, entry);
          try {
            sessionStorage.setItem(`pwa_cache:${key}`, JSON.stringify(entry));
          } catch {
            // ignore quota errors
          }
        })
        .catch(() => {});
    }

    return Promise.resolve(fakeResponse);
  }

  return rawGet<T, AxiosResponse<T>, D>(url, config).then((res) => {
    const entry = { data: res.data, ts: Date.now() };
    memoryCache.set(key, entry);
    try {
      sessionStorage.setItem(`pwa_cache:${key}`, JSON.stringify(entry));
    } catch {
      // ignore quota errors
    }
    return res as unknown as R;
  });
} as typeof apiClient.get;
