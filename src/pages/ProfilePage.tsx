import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Shield,
  Moon,
  Sun,
  LogOut,
  Save,
  LogIn,
  UserPlus,
  Trash2,
  ChevronLeft,
  Smartphone,
  Heart,
  Code2,
  Info,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import { apiClient } from '../lib/api';

export const ProfilePage: React.FC = () => {
  const { user, token, logout, isDeveloper, isModerator, isAdmin, becomeDeveloper, refreshUser } = useAuth();

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [upgradingRole, setUpgradingRole] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [country, setCountry] = useState(user?.country || '');
  const [city, setCity] = useState(user?.city || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('pwa_theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setPhone(user.phone || '');
      setBio(user.bio || '');
      setCountry(user.country || '');
      setCity(user.city || '');
    }
  }, [user]);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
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
    showToast('تم مسح ذاكرة التخزين المؤقت بنجاح');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await apiClient.put('/auth/profile', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || null,
        bio: bio.trim() || null,
        country: country.trim() || null,
        city: city.trim() || null,
      });
      if (res.data?.success) {
        await refreshUser();
        setShowEditProfile(false);
        showToast('تم حفظ بيانات الحساب بنجاح');
      } else {
        showToast(res.data?.message || 'تعذر حفظ التغييرات', 'error');
      }
    } catch {
      showToast('تعذر حفظ البيانات، تأكد من الاتصال وحاول مجدداً', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleBecomeDeveloper = async () => {
    setUpgradingRole(true);
    const ok = await becomeDeveloper();
    setUpgradingRole(false);
    if (ok) {
      showToast('تمت ترقية حسابك إلى حساب مطور بنجاح!');
    } else {
      showToast('تعذر ترقية الحساب حالياً', 'error');
    }
  };

  const roleTitle = user?.roles?.includes('admin')
    ? 'مدير النظام'
    : user?.roles?.includes('moderator')
    ? 'مشرف معتمد'
    : user?.roles?.includes('developer')
    ? 'مطور تطبيقات'
    : 'مستخدم';

  const displayInitial = user?.first_name
    ? user.first_name.charAt(0).toUpperCase()
    : user?.username?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="gp-settings-container">
      <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 1rem 0', color: 'var(--text-main)' }}>
        الحساب والإعدادات
      </h1>

      {statusMsg && (
        <div
          style={{
            padding: '0.8rem 1rem',
            borderRadius: '12px',
            marginBottom: '1rem',
            fontSize: '0.88rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: statusMsg.type === 'success' ? 'var(--success-bg)' : '#fef2f2',
            color: statusMsg.type === 'success' ? 'var(--success-text)' : '#b91c1c',
            border: `1px solid ${statusMsg.type === 'success' ? 'var(--success-border)' : '#fecaca'}`,
          }}
        >
          <CheckCircle2 size={16} />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* 1. بطاقة الحساب (أسلوب قوقل بلاي) */}
      {token && user ? (
        <div className="gp-account-card">
          <div className="gp-account-left">
            <div className="gp-account-avatar">{displayInitial}</div>
            <div className="gp-account-meta">
              <h2>{user.full_name || `${user.first_name} ${user.last_name}`.trim() || user.username}</h2>
              <p>{user.email}</p>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '0.3rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.55rem',
                  borderRadius: '999px',
                  background: 'var(--primary-50)',
                  color: 'var(--primary)',
                }}
              >
                {roleTitle}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="btn btn-outline"
            style={{ borderRadius: '999px', padding: '0.45rem 1rem', fontSize: '0.84rem', color: '#dc2626', borderColor: '#fecaca' }}
          >
            <LogOut size={15} />
            <span>خروج</span>
          </button>
        </div>
      ) : (
        <div className="gp-account-card">
          <div className="gp-account-left">
            <div className="gp-account-avatar" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
              <UserIcon size={24} />
            </div>
            <div className="gp-account-meta">
              <h2>مرحباً بك في PWA Store</h2>
              <p>سجّل دخولك لمزامنة تطبيقاتك والمفضلة</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary" style={{ borderRadius: '999px', padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
              <LogIn size={15} />
              <span>دخول</span>
            </Link>
            <Link to="/register" className="btn btn-outline" style={{ borderRadius: '999px', padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
              <UserPlus size={15} />
              <span>حساب جديد</span>
            </Link>
          </div>
        </div>
      )}

      {/* 2. إدارة التطبيقات والجهاز (مثل قوقل بلاي) */}
      <div className="gp-settings-group">
        <div className="gp-settings-group-title">إدارة التطبيقات والجهاز</div>

        <Link to="/me/installations" className="gp-setting-item">
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon"><Smartphone size={18} /></div>
            <div className="gp-setting-text">
              <strong>تطبيقاتي المثبتة</strong>
              <span>عرض وإدارة التطبيقات التي قمت بتثبيتها</span>
            </div>
          </div>
          <ChevronLeft size={18} color="var(--text-muted)" />
        </Link>

        <Link to="/favorites" className="gp-setting-item">
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon"><Heart size={18} /></div>
            <div className="gp-setting-text">
              <strong>المفضلة</strong>
              <span>التطبيقات المحفوظة للوصول السريع</span>
            </div>
          </div>
          <ChevronLeft size={18} color="var(--text-muted)" />
        </Link>
      </div>

      {/* 3. الإعدادات العامة (المظهر واللغة والتخزين) */}
      <div className="gp-settings-group">
        <div className="gp-settings-group-title">الإعدادات العامة</div>

        <button type="button" onClick={toggleTheme} className="gp-setting-item">
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </div>
            <div className="gp-setting-text">
              <strong>المظهر</strong>
              <span>{theme === 'dark' ? 'الوضع الداكن مُفعّل (اضغط للتبديل)' : 'الوضع الفاتح مُفعّل (اضغط للتبديل)'}</span>
            </div>
          </div>
          <span className="gp-install-pill">{theme === 'dark' ? 'داكن' : 'فاتح'}</span>
        </button>

        <div className="gp-setting-item" style={{ cursor: 'default' }}>
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon"><Globe size={18} /></div>
            <div className="gp-setting-text">
              <strong>اللغة</strong>
              <span>العربية (الافتراضية)</span>
            </div>
          </div>
        </div>

        <button type="button" onClick={handleClearCache} className="gp-setting-item">
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon"><Trash2 size={18} /></div>
            <div className="gp-setting-text">
              <strong>مسح ذاكرة التخزين المؤقت</strong>
              <span>تحرير المساحة وتحديث بيانات المتجر</span>
            </div>
          </div>
          <ChevronLeft size={18} color="var(--text-muted)" />
        </button>
      </div>

      {/* 4. البيانات الشخصية والحساب (عند تسجيل الدخول) */}
      {token && user && (
        <div className="gp-settings-group">
          <div className="gp-settings-group-title">الحساب والأمان</div>

          <button
            type="button"
            onClick={() => setShowEditProfile((prev) => !prev)}
            className="gp-setting-item"
          >
            <div className="gp-setting-item-left">
              <div className="gp-setting-icon"><UserIcon size={18} /></div>
              <div className="gp-setting-text">
                <strong>البيانات الشخصية</strong>
                <span>تعديل الاسم، رقم الهاتف، والمدينة</span>
              </div>
            </div>
            <ChevronLeft size={18} color="var(--text-muted)" />
          </button>

          {showEditProfile && (
            <form
              onSubmit={handleSaveProfile}
              style={{ padding: '1rem 1.15rem', borderTop: '1px solid var(--border)', display: 'grid', gap: '0.75rem' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>الاسم الأول</label>
                  <input className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>الاسم الأخير</label>
                  <input className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>رقم الهاتف</label>
                  <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="اختياري" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>المدينة</label>
                  <input className="input-field" value={city} onChange={(e) => setCity(e.target.value)} placeholder="اختياري" />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>نبذة عنك</label>
                <textarea className="input-field" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="اكتب نبذة قصيرة..." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowEditProfile(false)} className="btn btn-outline">
                  إلغاء
                </button>
                <button type="submit" disabled={savingProfile} className="btn btn-primary">
                  <Save size={15} />
                  <span>{savingProfile ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 5. بوابة المطورين والإدارة */}
      {token && user && (
        <div className="gp-settings-group">
          <div className="gp-settings-group-title">المطورون والإدارة</div>

          {isDeveloper || isAdmin ? (
            <Link to="/developer/dashboard" className="gp-setting-item">
              <div className="gp-setting-item-left">
                <div className="gp-setting-icon"><Code2 size={18} /></div>
                <div className="gp-setting-text">
                  <strong>لوحة تحكم المطور</strong>
                  <span>إدارة تطبيقاتك وإحصائيات التثبيت</span>
                </div>
              </div>
              <ChevronLeft size={18} color="var(--text-muted)" />
            </Link>
          ) : (
            <button type="button" onClick={handleBecomeDeveloper} disabled={upgradingRole} className="gp-setting-item">
              <div className="gp-setting-item-left">
                <div className="gp-setting-icon"><Code2 size={18} /></div>
                <div className="gp-setting-text">
                  <strong>الترقية إلى حساب مطور</strong>
                  <span>{upgradingRole ? 'جاري الترقية...' : 'انشر تطبيقات PWA الخاصة بك في المتجر'}</span>
                </div>
              </div>
              <span className="gp-install-pill">ترقية</span>
            </button>
          )}

          {(isModerator || isAdmin) && (
            <Link to="/admin" className="gp-setting-item">
              <div className="gp-setting-item-left">
                <div className="gp-setting-icon"><Shield size={18} /></div>
                <div className="gp-setting-text">
                  <strong>لوحة الإدارة والإشراف</strong>
                  <span>مراجعة التطبيقات المعلقة والبلاغات</span>
                </div>
              </div>
              <ChevronLeft size={18} color="var(--text-muted)" />
            </Link>
          )}
        </div>
      )}

      {/* 6. حول التطبيق */}
      <div className="gp-settings-group">
        <div className="gp-settings-group-title">حول متجر PWA Store</div>
        <div className="gp-setting-item" style={{ cursor: 'default' }}>
          <div className="gp-setting-item-left">
            <div className="gp-setting-icon"><Info size={18} /></div>
            <div className="gp-setting-text">
              <strong>الإصدار</strong>
              <span>PWA Store v1.0.0 — يدعم التثبيت والعمل دون اتصال</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
