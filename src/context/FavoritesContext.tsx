import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { PwaItem, ApiResponse } from '../types/api';
import { apiClient } from '../lib/api';

interface FavoritesContextType {
  favorites: PwaItem[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (pwa: PwaItem) => Promise<void>;
  favoritesCount: number;
  loading: boolean;
  refreshFavorites: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<PwaItem[]>(() => {
    try {
      const saved = localStorage.getItem('pwa_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState<boolean>(false);

  // حفظ في localStorage دائماً للعمل حتى في وضع عدم الاتصال (Offline Resilience)
  useEffect(() => {
    try {
      localStorage.setItem('pwa_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites to localStorage', e);
    }
  }, [favorites]);

  // مزامنة المفضلات مع قاعدة البيانات إذا كان المستخدم مسجلاً
  const refreshFavorites = useCallback(async () => {
    const token = localStorage.getItem('pwa_token');
    if (!token) return;

    try {
      setLoading(true);
      const res = await apiClient.get<ApiResponse<PwaItem[]>>('/favorites', {
        params: { per_page: 50 },
      });

      if (res.data.success && Array.isArray(res.data.data)) {
        setFavorites(res.data.data);
      }
    } catch (err) {
      // في حالة عدم توفر السيرفر أو وضع الأوفلاين، نحتفظ بنسخة الـ localStorage
      console.warn('Syncing favorites with backend failed, using local copy:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // المزامنة التلقائية عند بدء التشغيل وتغير التوكن
  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  const isFavorite = (id: number): boolean => {
    return favorites.some((item) => item.id === id);
  };

  const toggleFavorite = async (pwa: PwaItem) => {
    const exists = isFavorite(pwa.id);

    // 1. تحديث متفائل فوري للواجهة (Optimistic UI Update)
    setFavorites((prev) => {
      if (exists) {
        return prev.filter((item) => item.id !== pwa.id);
      } else {
        return [...prev, pwa];
      }
    });

    // 2. مزامنة مع السيرفر وقاعدة البيانات إن كان مسجلاً
    const token = localStorage.getItem('pwa_token');
    if (token) {
      try {
        await apiClient.post(`/favorites/${pwa.id}`);
      } catch (err) {
        console.warn('Persisting favorite to API failed, stored locally:', err);
      }
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isFavorite,
        toggleFavorite,
        favoritesCount: favorites.length,
        loading,
        refreshFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
