import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Moon,
  Sun,
  User as UserIcon,
  Grid,
  Sparkles,
  X,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SearchAutocomplete } from './SearchAutocomplete';
import { saveSearchQuery } from '../lib/searchUtils';
import { apiClient } from '../lib/api';

interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleDarkMode }) => {
  const [searchVal, setSearchVal] = useState('');
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<any[]>([
    {
      id: 1,
      type: 'account',
      title: 'حالة الحساب',
      text: user?.is_verified ? 'حسابك موثق رسمياً بالهوية لدى إدارة المتجر' : 'تم تفعيل حسابك بنجاح في متجر PWA Store',
      time: 'الآن',
      read: false,
    },
    {
      id: 2,
      type: 'update',
      title: 'تحديثات المنصة',
      text: 'تم إطلاق محرك AI Discovery المعتمد على الذكاء الاصطناعي لاكتشاف التطبيقات بدقة.',
      time: 'مؤخراً',
      read: true,
    },
  ]);

  // جلب الإشعارات الحقيقية من قاعدة البيانات عند تسجيل الدخول
  useEffect(() => {
    if (!token) return;

    apiClient
      .get('/notifications')
      .then((res) => {
        if (res.data?.success && res.data?.data?.notifications) {
          const list = res.data.data.notifications.map((n: any) => ({
            id: n.id,
            type: n.type || 'system',
            title: n.title,
            text: n.content,
            time: new Date(n.created_at).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' }),
            read: n.is_read,
          }));
          if (list.length > 0) {
            setNotifications(list);
          }
        }
      })
      .catch(() => {});
  }, [token]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (token) {
      try {
        await apiClient.post('/notifications/mark-all-read');
      } catch (err) {
        console.warn('Marking all notifications as read on backend failed:', err);
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      saveSearchQuery(searchVal.trim());
      setIsDesktopSearchOpen(false);
      setIsMobileSearchOpen(false);
      navigate(`/search?q=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <header className="top-header-unified">
      {/* 1. الصف الرئيسي للرأس */}
      <div className="header-main-row">
        {/* شعار المتجر الرسمي */}
        <Link to="/" className="header-brand-pill">
          <img
            src="/logo-icon.png"
            alt="PWA Store Logo"
            className="header-brand-logo-img"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="header-brand-text">
            <span className="header-brand-name">PWA Store</span>
            <span className="header-brand-badge">متجر التطبيقات</span>
          </div>
        </Link>

        {/* حقل البحث الذكي لشاشات الديسكتوب والتابلت */}
        <div className="desktop-search-container" style={{ position: 'relative', flex: 1, maxWidth: '580px' }}>
          <form onSubmit={handleSearchSubmit} className="desktop-search-form">
            <Search size={16} color="var(--text-muted)" className="search-icon-inside" />
            <input
              type="text"
              placeholder="ابحث بالاسم، الوصف، أو الوظيفة (مثال: إدارة المصاريف، شطرنج، أدوات)..."
              value={searchVal}
              onFocus={() => setIsDesktopSearchOpen(true)}
              onChange={(e) => {
                setSearchVal(e.target.value);
                setIsDesktopSearchOpen(true);
              }}
              className="desktop-search-input"
              aria-label="حقل البحث"
            />
            {searchVal && (
              <button
                type="button"
                onClick={() => setSearchVal('')}
                style={{ padding: '2px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                title="مسح النص"
              >
                <X size={14} />
              </button>
            )}
          </form>

          {/* قائمة الاقتراحات والإكمال التلقائي الذكي */}
          <SearchAutocomplete
            query={searchVal}
            isOpen={isDesktopSearchOpen}
            onQueryChange={(newVal) => setSearchVal(newVal)}
            onClose={() => setIsDesktopSearchOpen(false)}
          />
        </div>

        {/* روابط التنقل السريع وأزرار الإجراءات */}
        <div className="header-actions-group">
          {/* رابط سريع للتصنيفات */}
          <Link to="/categories" className="header-quick-nav-btn" title="تصفح كافة التصنيفات">
            <Grid size={16} />
            <span className="hide-on-mobile-xs">التصنيفات</span>
          </Link>

          {/* زر تبديل الوضع الليلي مع دعم قارئ الشاشة وMicro Interaction */}
          <button
            type="button"
            onClick={toggleDarkMode}
            className="action-circle-btn theme-toggle-btn"
            title={isDarkMode ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            aria-label={isDarkMode ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            aria-pressed={isDarkMode}
          >
            {isDarkMode ? <Sun size={17} color="#f59e0b" className="theme-icon sun" /> : <Moon size={17} color="var(--text-main)" className="theme-icon moon" />}
          </button>

          {/* زر وقائمة الإشعارات المتطورة */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="action-circle-btn"
              title="مركز الإشعارات والتنبيهات"
              aria-label="مركز الإشعارات"
              aria-expanded={showNotifications}
            >
              <Bell size={17} color="var(--text-main)" />
              {unreadCount > 0 && <span className="notification-ping-badge">{unreadCount}</span>}
            </button>

            {showNotifications && (
              <div className="notifications-dropdown-card" role="region" aria-label="قائمة الإشعارات">
                <div className="notif-dropdown-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Bell size={15} color="var(--primary)" />
                    <h4 className="notif-header-title">الإشعارات والتنبيهات</h4>
                  </div>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="notif-mark-read-btn"
                    >
                      <Check size={12} />
                      <span>تحديد الكل كمقروء</span>
                    </button>
                  ) : (
                    <span className="notif-all-read-badge">الكل مقروء</span>
                  )}
                </div>

                <div className="notif-items-list">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`notif-item-row ${!item.read ? 'unread' : ''}`}
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
                        );
                      }}
                    >
                      <div className="notif-item-icon">
                        {item.type === 'account' && <ShieldCheck size={16} color="var(--primary)" />}
                        {item.type === 'review' && <CheckCircle2 size={16} color="#10b981" />}
                        {item.type === 'update' && <Sparkles size={16} color="#f59e0b" />}
                      </div>
                      <div className="notif-item-body">
                        <div className="notif-item-title-row">
                          <strong>{item.title}</strong>
                          <span className="notif-time-tag">{item.time}</span>
                        </div>
                        <p>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* الملف الشخصي أو زر الدخول */}
          {token && user ? (
            <Link
              to="/profile"
              className="user-profile-badge-btn"
              title="إعدادات الحساب"
            >
              <div className="user-avatar-tiny">
                {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="user-name-inline">
                {user.first_name || user.name || 'حسابي'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="login-pill-btn"
            >
              <UserIcon size={15} />
              <span>دخول</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. شريط البحث المخصص للموبايل مع الإكمال التلقائي */}
      <div className="mobile-search-wrapper" style={{ position: 'relative', width: '100%' }}>
        <form onSubmit={handleSearchSubmit} className="mobile-search-bar-row">
          <Search size={16} color="var(--text-muted)" className="search-icon-inside" />
          <input
            type="text"
            placeholder="ابحث عن تطبيق، لعبة، أو وظيفة..."
            value={searchVal}
            onFocus={() => setIsMobileSearchOpen(true)}
            onChange={(e) => {
              setSearchVal(e.target.value);
              setIsMobileSearchOpen(true);
            }}
            className="mobile-search-input"
            aria-label="حقل بحث الموبايل"
          />
          {searchVal && (
            <button
              type="button"
              onClick={() => setSearchVal('')}
              style={{ position: 'absolute', left: '1.75rem', padding: '4px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              title="مسح"
            >
              <X size={14} />
            </button>
          )}
        </form>

        <SearchAutocomplete
          query={searchVal}
          isOpen={isMobileSearchOpen}
          onQueryChange={(newVal) => setSearchVal(newVal)}
          onClose={() => setIsMobileSearchOpen(false)}
        />
      </div>
    </header>
  );
};
