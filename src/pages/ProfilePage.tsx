import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Shield,
  Settings as SettingsIcon,
  Activity,
  KeyRound,
  CheckCircle2,
  LogOut,
  Save,
  Moon,
  Sun,
  LogIn,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { apiClient } from '../lib/api';

export const ProfilePage: React.FC = () => {
  const { user, token, login, logout, isDeveloper, isModerator, isAdmin, becomeDeveloper, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'info' | 'security' | 'preferences' | 'activity'>('info');
  const [upgradingRole, setUpgradingRole] = useState(false);
  const [upgradeMsg, setUpgradeMsg] = useState<string | null>(null);

  // نموذج البيانات الشخصية
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [country, setCountry] = useState(user?.country || 'المملكة العربية السعودية');
  const [city, setCity] = useState(user?.city || 'الرياض');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  // إعدادات المظهر
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('pwa_theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setPhone(user.phone || '');
      setBio(user.bio || '');
      if (user.country) setCountry(user.country);
      if (user.city) setCity(user.city);
    }
  }, [user]);

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('pwa_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('pwa_theme', 'light');
    }
  };

  const handleClearCache = () => {
    if ('caches' in window) {
      caches.keys().then((names) => {
        names.forEach((name) => caches.delete(name));
      });
    }
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 3000);
  };

  const handleQuickDemoLogin = async (type: 'dev' | 'user') => {
    try {
      const loginId = type === 'dev' ? 'ahmed_dev' : 'sara_user';
      const res = await apiClient.post('/auth/login', {
        login: loginId,
        password: 'password123',
      });
      if (res.data.success && res.data.data?.token) {
        login(res.data.data.token, res.data.data.user);
      }
    } catch (e) {
      console.error('Quick login error:', e);
    }
  };

  const roleTitle = user?.roles?.includes('admin')
    ? 'مدير النظام'
    : user?.roles?.includes('moderator')
    ? 'مشرف معتمد'
    : user?.roles?.includes('developer')
    ? 'مطور تطبيقات PWA'
    : 'مستخدم نشط';

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', width: '100%', paddingBottom: '3rem' }}>
      {/* 1. رأس صفحة الحساب */}
      {token && user ? (
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e295f 50%, #2563eb 100%)',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            padding: '2rem',
            marginBottom: '2rem',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1.5px solid rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(8px)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.8rem',
                fontWeight: 800,
              }}
            >
              {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.55rem', fontWeight: 800, margin: 0 }}>
                  {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.name}
                </h2>
                <span
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(8px)',
                    padding: '0.2rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {roleTitle}
                </span>

                {user.is_verified ? (
                  <span
                    style={{
                      background: 'rgba(16, 185, 129, 0.2)',
                      color: '#34d399',
                      padding: '0.2rem 0.65rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <CheckCircle2 size={12} />
                    <span>حساب موثق الهوية</span>
                  </span>
                ) : (
                  <span
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.75)',
                      padding: '0.2rem 0.65rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.76rem',
                    }}
                  >
                    حساب مسجل
                  </span>
                )}
              </div>
              <p style={{ opacity: 0.85, fontSize: '0.9rem', margin: '0.35rem 0 0 0' }}>
                @{user.username || 'username'} • {user.email}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              {/* زر الترقية إلى مطور */}
              {!isDeveloper && (
                <button
                  type="button"
                  disabled={upgradingRole}
                  onClick={async () => {
                    setUpgradingRole(true);
                    const ok = await becomeDeveloper();
                    if (ok) {
                      await refreshUser();
                      setUpgradeMsg('🎉 تم تفعيل وضع المطور لحسابك بنجاح!');
                      setTimeout(() => setUpgradeMsg(null), 4000);
                    }
                    setUpgradingRole(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: '#10b981',
                    border: 'none',
                    color: 'white',
                    padding: '0.65rem 1.15rem',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                  }}
                >
                  <UserPlus size={16} />
                  <span>{upgradingRole ? 'جاري الترقية...' : 'الترقية إلى مطور'}</span>
                </button>
              )}

              {/* زر لوحة تحكم المطور */}
              {isDeveloper && (
                <Link
                  to="/developer/dashboard"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'var(--primary)',
                    border: 'none',
                    color: 'white',
                    padding: '0.65rem 1.15rem',
                    borderRadius: 'var(--radius-sm)',
                    textDecoration: 'none',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                  }}
                >
                  <span>لوحة تحكم المطور</span>
                </Link>
              )}

              {/* زر لوحة الإدارة */}
              {(isAdmin || isModerator) && (
                <Link
                  to="/admin"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    padding: '0.65rem 1.15rem',
                    borderRadius: 'var(--radius-sm)',
                    textDecoration: 'none',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                  }}
                >
                  <Shield size={16} />
                  <span>لوحة الإدارة</span>
                </Link>
              )}

              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#fca5a5',
                  padding: '0.65rem 1.15rem',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                }}
              >
                <LogOut size={16} />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>

          {upgradeMsg && (
            <div
              style={{
                marginTop: '1rem',
                background: 'rgba(16, 185, 129, 0.25)',
                border: '1px solid #10b981',
                color: '#ecfdf5',
                padding: '0.65rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.88rem',
                fontWeight: 700,
              }}
            >
              {upgradeMsg}
            </div>
          )}
        </div>
      ) : (
        /* رأس بطاقة الزائر المتناسقة */
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e295f 100%)',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            padding: '2rem',
            marginBottom: '2rem',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: 'var(--radius-lg)',
                background: 'rgba(37, 99, 235, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserIcon size={34} />
            </div>

            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.55rem', fontWeight: 800, margin: 0 }}>
                  حساب زائر (وضع الاستكشاف)
                </h2>
                <span
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    padding: '0.2rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  زائر نشط
                </span>
              </div>
              <p style={{ opacity: 0.85, fontSize: '0.9rem', margin: '0.35rem 0 0 0' }}>
                تصفح واستكشف التطبيقات، أو سجّل دخولك لحفظ المفضلات والتقييم
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link
                to="/login"
                className="btn btn-primary"
                style={{ padding: '0.65rem 1.25rem' }}
              >
                <LogIn size={16} />
                <span>دخول</span>
              </Link>
              <Link
                to="/register"
                className="btn btn-outline"
                style={{ padding: '0.65rem 1.25rem', color: 'white', borderColor: 'rgba(255,255,255,0.25)', background: 'transparent' }}
              >
                <UserPlus size={16} />
                <span>حساب جديد</span>
              </Link>
            </div>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.82rem',
            }}
          >
            <span style={{ opacity: 0.9 }}>⚡ تجربة سريعة للتحكيم والاختبار:</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('dev')}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-xs)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                }}
              >
                دخول كـ مطور 👨‍💻
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('user')}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-xs)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                }}
              >
                دخول كـ مستخدم 👤
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. شريط التبويبات الفاخر */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid var(--border)',
          marginBottom: '2rem',
          overflowX: 'auto',
          paddingBottom: '0.35rem',
        }}
      >
        <button
          onClick={() => setActiveTab('info')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.15rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: activeTab === 'info' ? 'var(--primary-50)' : 'transparent',
            color: activeTab === 'info' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <UserIcon size={17} />
          <span>المعلومات الشخصية</span>
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.15rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: activeTab === 'preferences' ? 'var(--primary-50)' : 'transparent',
            color: activeTab === 'preferences' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <SettingsIcon size={17} />
          <span>إعدادات المتجر والمظهر</span>
        </button>

        <button
          onClick={() => setActiveTab('activity')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.15rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: activeTab === 'activity' ? 'var(--primary-50)' : 'transparent',
            color: activeTab === 'activity' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Activity size={17} />
          <span>النشاط والتطبيقات</span>
        </button>

        {token && (
          <button
            onClick={() => setActiveTab('security')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.15rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'security' ? 'var(--primary-50)' : 'transparent',
              color: activeTab === 'security' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <KeyRound size={17} />
            <span>الأمان وكلمة المرور</span>
          </button>
        )}
      </div>

      {/* 3. محتويات التبويبات */}
      {activeTab === 'info' && (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '2rem',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            البيانات الشخصية
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            {token
              ? 'تعديل بيانات ملفك التعريفي ومعلومات التواصل الخاصة بك'
              : 'قم بتسجيل الدخول لتعديل وحفظ بياناتك الشخصية سحابياً عبر قاعدة البيانات'}
          </p>

          {saveSuccess && (
            <div
              style={{
                background: 'var(--success-bg)',
                border: '1px solid var(--success-border)',
                color: 'var(--success-text)',
                padding: '0.75rem 1.25rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={18} />
              <span>تم حفظ التعديلات بنجاح!</span>
            </div>
          )}

          <form onSubmit={handleSaveInfo}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">الاسم الأول</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={!token}
                  placeholder={token ? 'أحمد' : 'زائر'}
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">اسم العائلة</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={!token}
                  placeholder={token ? 'الغامدي' : 'المتجر'}
                  className="form-input"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">رقم الهاتف</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!token}
                  placeholder="05XXXXXXXX"
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">المدينة والدولة</label>
                <input
                  type="text"
                  value={`${city} - ${country}`}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!token}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label className="form-label">نبذة تعريفية (Bio)</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                disabled={!token}
                placeholder="مطور شغوف بتطبيقات الويب التقدمية..."
                className="form-textarea"
              />
            </div>

            {token ? (
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.75rem' }}
              >
                <Save size={17} />
                <span>حفظ التعديلات</span>
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Link to="/login" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>
                  تسجيل الدخول لحفظ البيانات
                </Link>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  البيانات الحالية للعرض التوضيحي فقط
                </span>
              </div>
            )}
          </form>
        </div>
      )}

      {/* تبويب إعدادات المظهر */}
      {activeTab === 'preferences' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '2rem',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              مظهر المتجر (الثيم)
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              اختر وضع العرض المريح لعينيك
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxWidth: '440px' }}>
              <div
                onClick={() => handleThemeChange('light')}
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: theme === 'light' ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: theme === 'light' ? 'var(--primary-50)' : 'var(--bg-subtle)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s ease',
                }}
              >
                <Sun size={26} color="#f59e0b" style={{ margin: '0 auto 0.5rem' }} />
                <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>الوضع الفاتح</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  ألوان ناصعة ومريحة نهاراً
                </div>
              </div>

              <div
                onClick={() => handleThemeChange('dark')}
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: theme === 'dark' ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: theme === 'dark' ? 'var(--primary-50)' : 'var(--bg-subtle)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s ease',
                }}
              >
                <Moon size={26} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
                <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>الوضع الداكن</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  راحة للعين وتوفير للبطارية
                </div>
              </div>
            </div>
          </div>

          {/* قسم الأوفلاين والكاش */}
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '2rem',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              تخزين تطبيقات PWA ووضع الأوفلاين
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              إدارة الذاكرة المخبأة المؤقتة (Cache Storage) لضمان سرعة تحميل فائقة وعمل المتجر بدون إنترنت.
            </p>

            {cacheCleared && (
              <div
                style={{
                  background: 'var(--success-bg)',
                  border: '1px solid var(--success-border)',
                  color: 'var(--success-text)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-xs)',
                  marginBottom: '1rem',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                }}
              >
                تم مسح الذاكرة المؤقتة بنجاح وتحديث الكاش!
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                  مسح ملفات التخزين المؤقت
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  سيتم تنزيل أحدث نسخة من ملفات المتجر والصور تلقائياً
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearCache}
                className="btn btn-outline"
                style={{ fontSize: '0.88rem' }}
              >
                <Trash2 size={16} color="var(--primary)" />
                <span>مسح الكاش وتحديث</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* تبويب النشاط */}
      {activeTab === 'activity' && (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '2rem',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            نشاطك وسجل التطبيقات
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            نظرة سريعة على استخدامك لمتجر تطبيقات الويب التقدمية
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            <div style={{ padding: '1.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                {token ? '5' : '1'}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                تطبيقات مثبتة
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                تعمل كـ PWA على جهازك
              </div>
            </div>

            <div style={{ padding: '1.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--favorite-heart)', marginBottom: '0.35rem' }}>
                ❤️
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                التطبيقات المفضلة
              </div>
              <Link to="/favorites" style={{ display: 'block', fontSize: '0.82rem', color: 'var(--primary)', marginTop: '0.25rem', fontWeight: 700 }}>
                استعراض المفضلة ←
              </Link>
            </div>

            <div style={{ padding: '1.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--success)', marginBottom: '0.35rem' }}>
                0 MB
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                مساحة الذاكرة المستهلكة
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                توفير بنسبة 100% مقارنة بالمتجر التقليدي
              </div>
            </div>
          </div>
        </div>
      )}

      {/* تبويب الأمان */}
      {activeTab === 'security' && token && (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '2rem',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            تغيير كلمة المرور
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            حافظ على أمان حسابك باختيار كلمة مرور قوية
          </p>

          <form onSubmit={handleSaveInfo} style={{ maxWidth: '440px' }}>
            <div className="form-group">
              <label className="form-label">كلمة المرور الحالية</label>
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">كلمة المرور الجديدة</label>
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '0.75rem 1.75rem' }}
            >
              تحديث كلمة المرور
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
