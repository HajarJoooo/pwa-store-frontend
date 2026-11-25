import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layers, LogIn, UserPlus, LogOut, LayoutDashboard, Bookmark, Compass } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, token, logout, isDeveloper } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo-area">
          <div className="logo-icon">
            <Layers size={22} />
          </div>
          <span>متجر PWA</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            الرئيسية
          </NavLink>
          <NavLink to="/categories">
            <Compass size={16} style={{ display: 'inline', marginLeft: '4px', verticalAlign: 'middle' }} />
            التصنيفات
          </NavLink>
          {token && (
            <NavLink to="/me/installations">
              <Bookmark size={16} style={{ display: 'inline', marginLeft: '4px', verticalAlign: 'middle' }} />
              تطبيقاتي المثبتة
            </NavLink>
          )}
          {token && isDeveloper && (
            <NavLink to="/developer/dashboard">
              <LayoutDashboard size={16} style={{ display: 'inline', marginLeft: '4px', verticalAlign: 'middle' }} />
              لوحة المطور
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                مرحباً، {user?.first_name || user?.username}
              </span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm" title="تسجيل الخروج">
                <LogOut size={16} />
                <span>خروج</span>
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogIn size={16} />
                <span>تسجيل الدخول</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                <span>حساب جديد</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

