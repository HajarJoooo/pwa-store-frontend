import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';
import { OfflineBanner, SkeletonGrid } from './components/UIStates';

// الصفحة الرئيسية مباشرة لتسريع العرض الأول (Fast First Contentful Paint)
import { HomePage } from './pages/HomePage';

// الصفحات المتبقية تُحمّل عند الطلب (Code-Splitting) لتسريع الأداء وتقليل حجم الحزم
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const PwaDetailPage = lazy(() => import('./pages/PwaDetailPage').then((m) => ({ default: m.PwaDetailPage })));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const MyInstallationsPage = lazy(() => import('./pages/MyInstallationsPage').then((m) => ({ default: m.MyInstallationsPage })));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const DeveloperDashboardPage = lazy(() => import('./pages/DeveloperDashboardPage').then((m) => ({ default: m.DeveloperDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

export const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('pwa_theme') === 'dark';
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('pwa_sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('pwa_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('pwa_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('pwa_sidebar_collapsed', String(next));
      return next;
    });
  };

  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <div className={`app-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <Sidebar
              isCollapsed={isSidebarCollapsed}
              onToggleCollapse={toggleSidebarCollapse}
            />

            <div className="main-wrapper">
              <OfflineBanner />
              <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />

              <main className="content-area">
                <Suspense fallback={<div style={{ padding: '2rem' }}><SkeletonGrid count={6} /></div>}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/pwas/:slug" element={<PwaDetailPage />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/me/installations" element={<MyInstallationsPage />} />
                    <Route path="/favorites" element={<FavoritesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/developer/dashboard" element={<DeveloperDashboardPage />} />
                    <Route path="/moderator" element={<AdminDashboardPage />} />
                    <Route path="/admin" element={<AdminDashboardPage />} />
                  </Routes>
                </Suspense>
              </main>

              <Footer />
            </div>

            <BottomNav />
          </div>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
