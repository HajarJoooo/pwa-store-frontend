import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { OfflineBanner, SkeletonGrid } from './components/UIStates';

// الصفحات الأساسية تُحمّل مباشرة لتسريع التنقل الفوري بين التبويبات
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { PwaDetailPage } from './pages/PwaDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { MyInstallationsPage } from './pages/MyInstallationsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ProfilePage } from './pages/ProfilePage';

// لوحات التحكم الثقيلة تُحمّل عند الطلب
const DeveloperDashboardPage = lazy(() => import('./pages/DeveloperDashboardPage').then((m) => ({ default: m.DeveloperDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

const AppLayoutShell: React.FC<{
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isSidebarCollapsed: boolean;
  toggleSidebarCollapse: () => void;
}> = ({ isDarkMode, toggleDarkMode, isSidebarCollapsed, toggleSidebarCollapse }) => {
  const location = useLocation();
  const isAdminPortal =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/moderator');

  if (isAdminPortal) {
    return (
      <div className="admin-standalone-shell" style={{ minHeight: '100dvh', background: 'var(--bg-main)' }}>
        <Suspense fallback={<div style={{ padding: '2rem' }}><SkeletonGrid count={4} /></div>}>
          <Routes>
            <Route path="/moderator" element={<AdminDashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Routes>
        </Suspense>
      </div>
    );
  }

  return (
    <>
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
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>

      <BottomNav />
    </>
  );
};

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
          <AppLayoutShell
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
            isSidebarCollapsed={isSidebarCollapsed}
            toggleSidebarCollapse={toggleSidebarCollapse}
          />
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
