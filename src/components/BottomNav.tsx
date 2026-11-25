import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, Clock, Heart, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const BottomNav: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isLinkActive = (path: string, searchParam?: string) => {
    if (searchParam) {
      return location.pathname === '/' && location.search.includes(searchParam);
    }
    if (path === '/') {
      return location.pathname === '/' && !location.search;
    }
    return location.pathname === path;
  };

  const navItems = [
    {
      to: '/',
      label: 'الرئيسية',
      icon: <Home size={20} />,
      isActive: isLinkActive('/'),
    },
    {
      to: '/categories',
      label: 'التصنيفات',
      icon: <Grid size={20} />,
      isActive: isLinkActive('/categories'),
    },
    {
      to: '/?sort=newest',
      label: 'الأحدث',
      icon: <Clock size={20} />,
      isActive: isLinkActive('/', 'sort=newest'),
    },
    {
      to: '/favorites',
      label: 'المفضلة',
      icon: <Heart size={20} />,
      isActive: isLinkActive('/favorites'),
    },
    {
      to: '/profile',
      label: user ? 'حسابي' : 'دخول',
      icon: <UserCheck size={20} />,
      isActive: isLinkActive('/profile') || isLinkActive('/login'),
    },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="شريط التنقل السفلي للهاتف">
      <div className="bottom-nav-inner">
        {navItems.map((item, index) => (
          <Link
            key={index}
            to={item.to}
            className={`bottom-nav-item ${item.isActive ? 'active' : ''}`}
            aria-current={item.isActive ? 'page' : undefined}
          >
            <div className="nav-icon-container">
              {item.icon}
            </div>
            <span className="bottom-nav-label">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
