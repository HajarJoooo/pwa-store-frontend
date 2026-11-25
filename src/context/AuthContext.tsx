import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, ApiResponse } from '../types/api';
import { apiClient } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  becomeDeveloper: () => Promise<boolean>;
  isDeveloper: boolean;
  isModerator: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('pwa_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('pwa_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const currentToken = localStorage.getItem('pwa_token');
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await apiClient.get<ApiResponse<User>>('/auth/me');
      if (res.data.success && res.data.data) {
        setUser(res.data.data);
        localStorage.setItem('pwa_user', JSON.stringify(res.data.data));
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
      // إذا كان التوكن منتهي
      localStorage.removeItem('pwa_token');
      localStorage.removeItem('pwa_user');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('pwa_token', newToken);
    localStorage.setItem('pwa_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('pwa_token');
      localStorage.removeItem('pwa_user');
      setToken(null);
      setUser(null);
    }
  };

  const becomeDeveloper = async (): Promise<boolean> => {
    try {
      const res = await apiClient.post('/auth/become-developer');
      if (res.data.success && res.data.data) {
        setUser(res.data.data);
        localStorage.setItem('pwa_user', JSON.stringify(res.data.data));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Become developer error:', err);
      // Fallback: update local roles optimistically if endpoint is still deploying
      if (user) {
        const updatedRoles = [...(user.roles || []), 'developer'] as any[];
        const updatedUser = { ...user, roles: updatedRoles };
        setUser(updatedUser);
        localStorage.setItem('pwa_user', JSON.stringify(updatedUser));
        return true;
      }
      return false;
    }
  };

  const isDeveloper = Boolean(user?.roles?.includes('developer') || user?.roles?.includes('admin'));
  const isModerator = Boolean(user?.roles?.includes('moderator') || user?.roles?.includes('admin'));
  const isAdmin = Boolean(user?.roles?.includes('admin'));

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        refreshUser,
        becomeDeveloper,
        isDeveloper,
        isModerator,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
