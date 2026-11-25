// واجهات البيانات الخاصة بمتجر PWA بناءً على توثيق الـ API

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  username: string;
  email: string;
  phone?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  country?: string | null;
  city?: string | null;
  is_verified: boolean;
  is_active: boolean;
  roles: ('user' | 'developer' | 'moderator' | 'admin')[];
  permissions: string[];
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  description?: string | null;
  icon_url?: string | null;
  sort_order: number;
  pwas_count?: number;
  children?: Category[];
}

export interface PwaItem {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description?: string;
  manifest_url: string;
  start_url: string;
  icon_url?: string | null;
  screenshots?: string[];
  version: string;
  status?: 'draft' | 'pending' | 'approved' | 'rejected';
  rejection_reason?: string | null;
  is_published?: boolean;
  install_count: number;
  rating_average: number | string;
  review_count: number;
  is_free?: boolean;
  price?: number;
  privacy_policy_url?: string | null;
  compatibility_notes?: string | null;
  views_count?: number;
  clicks_count?: number;
  category?: {
    id?: number;
    name: string;
    name_ar: string;
    slug: string;
  };
  developer?: {
    id?: number;
    first_name: string;
    last_name: string;
    username: string;
    avatar_url?: string | null;
    is_verified?: boolean;
  };
  created_at?: string;
  updated_at?: string;
}

export interface Review {
  id: number;
  rating: number;
  title?: string | null;
  content?: string | null;
  helpful_count: number;
  created_at: string;
  reviewer?: {
    id?: number;
    first_name: string;
    username: string;
    avatar_url?: string | null;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
  links?: {
    first?: string;
    last?: string;
    prev?: string | null;
    next?: string | null;
  };
  errors?: Record<string, string[]> | null;
}

