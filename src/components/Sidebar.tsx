import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Grid,
  TrendingUp,
  Clock,
  Zap,
  Award,
  Heart,
  Smartphone,
  UserCheck,
  PlusCircle,
  LayoutDashboard,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { isModerator, isAdmin } = useAuth();
  const location = useLocation();

  // التحقق الدقيق من الرابط النشط لمنع تلوين جميع الروابط
  const isLinkActive = (path: string, searchParam?: string) => {
    if (searchParam) {
      return location.pathname === '/' && location.search.includes(searchParam);
    }
    if (path === '/') {
      return location.pathname === '/' && !location.search;
    }
    return location.pathname === path;
  };

  return (
    <aside
      className={`desktop-sidebar ${isCollapsed ? 'collapsed' : ''}`}
      aria-label="القائمة الجانبية الرئيسية"
    >
      {/* رأس القائمة الجانبية: الشعار وزر الطي/التوسيع */}
      <div className="sidebar-header-row">
        <Link to="/" className="sidebar-brand-wrapper" title="متجر PWA Store">
          <img
            src="/logo-icon.png"
            alt="PWA Store Logo"
            className="brand-logo-img"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          {!isCollapsed && (
            <div className="brand-title-wrap">
              <span className="brand-title">PWA Store</span>
              <span className="brand-subtitle">متجر تطبيقات الويب</span>
            </div>
          )}
        </Link>

        {/* زر طي وتوسيع القائمة الجانبية */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="sidebar-collapse-btn"
          title={isCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
          aria-label={isCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
        >
          {isCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {/* الروابط منظمة في 4 مجموعات منطقية دقيقة */}
      <nav className="sidebar-nav">
        {/* المجموعة 1: التصفح */}
        <div className="sidebar-nav-group">
          {!isCollapsed ? (
            <span className="sidebar-group-title">التصفح</span>
          ) : (
            <div className="sidebar-group-divider" />
          )}

          <Link
            to="/"
            className={`sidebar-link ${isLinkActive('/') ? 'active' : ''}`}
            title="الرئيسية"
          >
            <Home size={18} className="sidebar-icon" />
            {!isCollapsed && <span>الرئيسية</span>}
          </Link>

          <a
            href="/#apps-explorer"
            className="sidebar-link"
            title="استكشاف التطبيقات"
          >
            <Compass size={18} className="sidebar-icon" />
            {!isCollapsed && <span>استكشاف التطبيقات</span>}
          </a>

          <Link
            to="/categories"
            className={`sidebar-link ${isLinkActive('/categories') ? 'active' : ''}`}
            title="التصنيفات"
          >
            <Grid size={18} className="sidebar-icon" />
            {!isCollapsed && <span>التصنيفات</span>}
          </Link>
        </div>

        {/* المجموعة 2: الاكتشاف */}
        <div className="sidebar-nav-group">
          {!isCollapsed ? (
            <span className="sidebar-group-title">الاكتشاف</span>
          ) : (
            <div className="sidebar-group-divider" />
          )}

          <Link
            to="/?sort=popular"
            className={`sidebar-link ${isLinkActive('/', 'sort=popular') ? 'active' : ''}`}
            title="الأكثر شعبية"
          >
            <TrendingUp size={18} className="sidebar-icon" />
            {!isCollapsed && <span>الأكثر شعبية</span>}
          </Link>

          <Link
            to="/?sort=newest"
            className={`sidebar-link ${isLinkActive('/', 'sort=newest') ? 'active' : ''}`}
            title="الأحدث"
          >
            <Clock size={18} className="sidebar-icon" />
            {!isCollapsed && <span>الأحدث</span>}
          </Link>

          <Link
            to="/?filter=free"
            className={`sidebar-link ${isLinkActive('/', 'filter=free') ? 'active' : ''}`}
            title="المجانية"
          >
            <Zap size={18} className="sidebar-icon" />
            {!isCollapsed && <span>المجانية</span>}
          </Link>

          <Link
            to="/?filter=featured"
            className={`sidebar-link ${isLinkActive('/', 'filter=featured') ? 'active' : ''}`}
            title="المميزة"
          >
            <Award size={18} className="sidebar-icon" />
            {!isCollapsed && <span>المميزة</span>}
          </Link>
        </div>

        {/* المجموعة 3: حساب المستخدم */}
        <div className="sidebar-nav-group">
          {!isCollapsed ? (
            <span className="sidebar-group-title">حساب المستخدم</span>
          ) : (
            <div className="sidebar-group-divider" />
          )}

          <Link
            to="/favorites"
            className={`sidebar-link ${isLinkActive('/favorites') ? 'active' : ''}`}
            title="المفضلة"
          >
            <Heart size={18} className="sidebar-icon" />
            {!isCollapsed && <span>المفضلة</span>}
          </Link>

          <Link
            to="/me/installations"
            className={`sidebar-link ${isLinkActive('/me/installations') ? 'active' : ''}`}
            title="التطبيقات المثبتة"
          >
            <Smartphone size={18} className="sidebar-icon" />
            {!isCollapsed && <span>التطبيقات المثبتة</span>}
          </Link>

          <Link
            to="/profile"
            className={`sidebar-link ${isLinkActive('/profile') ? 'active' : ''}`}
            title="حسابي وإعداداتي"
          >
            <UserCheck size={18} className="sidebar-icon" />
            {!isCollapsed && <span>حسابي وإعداداتي</span>}
          </Link>
        </div>

        {/* المجموعة 4: المطورون */}
        <div className="sidebar-nav-group">
          {!isCollapsed ? (
            <span className="sidebar-group-title">المطورون</span>
          ) : (
            <div className="sidebar-group-divider" />
          )}

          <Link
            to="/developer/dashboard?action=new"
            className="sidebar-link"
            title="إضافة تطبيق"
          >
            <PlusCircle size={18} className="sidebar-icon" />
            {!isCollapsed && <span>إضافة تطبيق</span>}
          </Link>

          <Link
            to="/developer/dashboard"
            className={`sidebar-link ${isLinkActive('/developer/dashboard') ? 'active' : ''}`}
            title="لوحة تحكم المطور"
          >
            <LayoutDashboard size={18} className="sidebar-icon" />
            {!isCollapsed && <span>لوحة تحكم المطور</span>}
          </Link>

          {(isModerator || isAdmin) && (
            <Link
              to="/admin"
              className={`sidebar-link ${isLinkActive('/admin') || isLinkActive('/moderator') ? 'active' : ''}`}
              title="لوحة الإدارة والإشراف"
            >
              <ShieldCheck size={18} className="sidebar-icon" />
              {!isCollapsed && <span>لوحة الإدارة</span>}
            </Link>
          )}
        </div>
      </nav>

      {/* بطاقة رفع تطبيق الترويجية السفلية */}
      {!isCollapsed ? (
        <div className="sidebar-promo-card">
          <UploadCloud size={20} color="var(--primary)" style={{ margin: '0 auto 0.25rem' }} />
          <h4 className="sidebar-promo-title">انشر تطبيقك</h4>
          <p className="sidebar-promo-desc">وصل لآلاف المستخدمين عبر متجر PWA Store</p>
          <Link to="/developer/dashboard" className="btn btn-primary btn-sm sidebar-promo-btn">
            إضافة تطبيق
          </Link>
        </div>
      ) : (
        <div className="sidebar-collapsed-promo">
          <Link
            to="/developer/dashboard"
            className="sidebar-collapsed-promo-btn"
            title="انشر تطبيقك الآن"
          >
            <UploadCloud size={18} />
          </Link>
        </div>
      )}
    </aside>
  );
};
