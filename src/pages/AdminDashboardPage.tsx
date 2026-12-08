import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { PwaItem, Category, User, ApiResponse } from '../types/api';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Users,
  Grid,
  Flag,
  BarChart3,
  Search,
  Plus,
  Check,
  X,
  Lock,
  UserCheck,
  UserX,
  Eye,
  Package,
  Download,
  LogOut,
  Store,
  ChevronDown,
} from 'lucide-react';

type AdminTab = 'pending' | 'users' | 'categories' | 'reports' | 'stats';

export const AdminDashboardPage: React.FC = () => {
  const { user, token, login, logout, isModerator, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('pending');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // تسجيل دخول بوابة الإدارة
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  // التطبيقات المعلقة
  const [pendingApps, setPendingApps] = useState<PwaItem[]>([]);
  const [pendingSearch, setPendingSearch] = useState('');
  const [pendingLoading, setPendingLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [inspectPwa, setInspectPwa] = useState<PwaItem | null>(null);

  // المستخدمون
  const [usersList, setUsersList] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'developer' | 'admin'>('all');

  // التصنيفات
  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameAr, setNewCatNameAr] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [catSubmitting, setCatSubmitting] = useState(false);

  // الإحصاءات والبلاغات من الـ API
  const [platformStats, setPlatformStats] = useState<any>(null);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // رسائل التنبيه
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchPending = () => {
    setPendingLoading(true);
    apiClient
      .get<ApiResponse<PwaItem[]>>('/moderator/pwas/pending')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPendingApps(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setPendingLoading(false));
  };

  const fetchUsers = () => {
    setUsersLoading(true);
    apiClient
      .get<ApiResponse<User[]>>('/admin/users')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setUsersList(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setUsersLoading(false));
  };

  const fetchCategories = () => {
    setCatLoading(true);
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setCatLoading(false));
  };

  const fetchStats = () => {
    apiClient
      .get('/admin/stats')
      .then((res) => {
        if (res.data.success) {
          setPlatformStats(res.data.data);
        }
      })
      .catch(() => {});
  };

  const fetchReports = () => {
    setReportsLoading(true);
    apiClient
      .get('/admin/reports')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setReportsList(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setReportsLoading(false));
  };

  const refreshAll = () => {
    fetchPending();
    fetchUsers();
    fetchCategories();
    fetchStats();
    fetchReports();
  };

  useEffect(() => {
    if (token && (isModerator || isAdmin)) {
      refreshAll();
    }
  }, [token, isModerator, isAdmin]);

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      const res = await apiClient.post(`/moderator/pwas/${id}/approve`);
      if (res.data.success) {
        setMessage({ text: 'تمت الموافقة على التطبيق ونشره رسمياً في المتجر!', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== id));
        if (inspectPwa?.id === id) setInspectPwa(null);
        fetchStats();
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الموافقة', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || !rejectReason.trim()) return;
    setActionLoading(rejectId);
    try {
      const res = await apiClient.post(`/moderator/pwas/${rejectId}/reject`, {
        reason: rejectReason.trim(),
      });
      if (res.data.success) {
        setMessage({ text: 'تم رفض التطبيق وإرسال سبب الرفض للمطور.', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== rejectId));
        setRejectId(null);
        setRejectReason('');
        if (inspectPwa?.id === rejectId) setInspectPwa(null);
        fetchStats();
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الرفض', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleVerifyUser = async (userId: number) => {
    try {
      const res = await apiClient.post(`/admin/users/${userId}/toggle-verify`);
      if (res.data.success) {
        setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, is_verified: !u.is_verified } : u)));
        setMessage({ text: res.data.message || 'تم تحديث حالة التوثيق بنجاح', type: 'success' });
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'تعذر تحديث التوثيق', type: 'error' });
    }
  };

  const handleToggleActiveUser = async (userId: number) => {
    try {
      const res = await apiClient.post(`/admin/users/${userId}/toggle-active`);
      if (res.data.success) {
        setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, is_active: !u.is_active } : u)));
        setMessage({ text: res.data.message || 'تم تحديث حالة الحساب بنجاح', type: 'success' });
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'تعذر تحديث حالة الحساب', type: 'error' });
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatNameAr.trim()) return;
    setCatSubmitting(true);
    try {
      const res = await apiClient.post('/admin/categories', {
        name: newCatName.trim(),
        name_ar: newCatNameAr.trim(),
        slug: newCatSlug.trim() || undefined,
      });
      if (res.data.success) {
        setMessage({ text: 'تمت إضافة التصنيف الجديد بنجاح!', type: 'success' });
        setCategories((prev) => [...prev, res.data.data]);
        setShowAddCatModal(false);
        setNewCatName('');
        setNewCatNameAr('');
        setNewCatSlug('');
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'تعذر إضافة التصنيف', type: 'error' });
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleResolveReport = async (reportId: number, status: 'resolved' | 'dismissed') => {
    try {
      const res = await apiClient.post(`/admin/reports/${reportId}/resolve`, { status });
      if (res.data?.success) {
        setReportsList((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
        setMessage({
          text: status === 'resolved' ? 'تمت معالجة البلاغ بنجاح' : 'تم إغلاق البلاغ',
          type: 'success',
        });
      }
    } catch {
      setMessage({ text: 'تعذر تحديث حالة البلاغ', type: 'error' });
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);
    setAdminAuthLoading(true);
    try {
      const res = await apiClient.post('/auth/login', {
        login: adminLoginId.trim(),
        password: adminPassword,
      });
      if (res.data?.success && res.data?.data?.token) {
        login(res.data.data.token, res.data.data.user);
      } else {
        setAdminAuthError(res.data?.message || 'بيانات الدخول غير صحيحة');
      }
    } catch (err: any) {
      setAdminAuthError(err.response?.data?.message || 'تعذر تسجيل الدخول، تأكد من البيانات');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const filteredPendingApps = pendingApps.filter((app) => {
    if (!pendingSearch.trim()) return true;
    const q = pendingSearch.toLowerCase();
    return (
      app.name.toLowerCase().includes(q) ||
      (app.short_description || '').toLowerCase().includes(q) ||
      (app.developer?.username || '').toLowerCase().includes(q)
    );
  });

  const filteredUsers = usersList.filter((u) => {
    if (userRoleFilter !== 'all' && !u.roles?.includes(userRoleFilter)) return false;
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const name = (u.full_name || `${u.first_name} ${u.last_name}`).toLowerCase();
      if (
        !name.includes(q) &&
        !(u.email || '').toLowerCase().includes(q) &&
        !(u.username || '').toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const getFallbackIcon = (name: string) =>
    `https://placehold.co/96x96/2563eb/white?text=${encodeURIComponent(name.substring(0, 2))}`;

  // 1. شاشة تسجيل دخول مستقلة لبوابة الإدارة
  if (!token) {
    return (
      <div className="ap-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div
          style={{
            width: '100%',
            maxWidth: '400px',
            background: '#0f172a',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: '20px',
            padding: '1.75rem 1.35rem',
            boxShadow: '0 20px 44px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #1d4ed8, #2563eb)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.75rem',
              }}
            >
              <ShieldCheck size={26} />
            </div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.25rem 0', color: '#f8fafc' }}>
              بوابة إدارة PWA Store
            </h1>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>
              تسجيل دخول المدير أو المشرف
            </p>
          </div>

          {adminAuthError && (
            <div className="dev-form-feedback-alert error" style={{ marginBottom: '1rem' }}>
              <AlertCircle size={16} />
              <span>{adminAuthError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>البريد الإلكتروني أو اسم المستخدم</label>
              <input
                type="text"
                required
                className="form-input"
                style={{ background: '#070d1a', color: '#f8fafc', borderColor: 'rgba(148,163,184,0.22)' }}
                placeholder="أدخل بريد المدير أو اسم المستخدم"
                value={adminLoginId}
                onChange={(e) => setAdminLoginId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ color: '#cbd5e1' }}>كلمة المرور</label>
              <input
                type="password"
                required
                className="form-input"
                style={{ background: '#070d1a', color: '#f8fafc', borderColor: 'rgba(148,163,184,0.22)' }}
                placeholder="••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={adminAuthLoading} className="ap-btn primary" style={{ width: '100%', minHeight: '44px', fontSize: '0.9rem' }}>
              {adminAuthLoading ? 'جاري التحقق...' : 'دخول لبوابة الإدارة'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.15rem' }}>
            <Link to="/" style={{ fontSize: '0.82rem', color: '#94a3b8', textDecoration: 'none' }}>
              العودة إلى المتجر الرئيسي ←
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. شاشة عدم كفاية الصلاحيات
  if (!isModerator && !isAdmin) {
    return (
      <div className="ap-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            background: '#0f172a',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: '20px',
            padding: '1.75rem 1.35rem',
            textAlign: 'center',
          }}
        >
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(239,68,68,0.14)', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.85rem' }}>
            <Lock size={28} />
          </div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 0.4rem 0' }}>صلاحيات غير كافية</h1>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', margin: '0 0 1.25rem 0' }}>
            الحساب الحالي ({user?.email}) لا يملك صلاحية المدير أو المشرف.
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={logout} className="ap-btn">
              <LogOut size={15} />
              <span>تبديل الحساب</span>
            </button>
            <Link to="/" className="ap-btn primary">
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. بوابة الإدارة Mobile-First Dark Navy
  return (
    <div className="ap-shell">
      {/* Header صغير وأنيق مع قائمة منسدلة للحساب */}
      <header className="ap-header">
        <div className="ap-header-inner">
          <Link to="/admin" className="ap-brand">
            <img
              src="/logo-icon.png"
              alt="PWA Store"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <span className="ap-brand-title">PWA Store</span>
            <span className="ap-brand-pill">Admin</span>
          </Link>

          <div className="ap-account-menu-wrap">
            <button
              type="button"
              className="ap-account-trigger"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              aria-expanded={accountMenuOpen}
            >
              <span>{user?.first_name || user?.username || 'المدير'}</span>
              <ChevronDown size={14} />
            </button>

            {accountMenuOpen && (
              <div className="ap-account-dropdown">
                <div className="ap-dropdown-info">
                  <strong>{user?.full_name || user?.first_name || user?.username}</strong>
                  <span>{user?.email}</span>
                </div>
                <Link to="/" className="ap-dropdown-item" onClick={() => setAccountMenuOpen(false)}>
                  <Store size={15} />
                  <span>عرض المتجر</span>
                </Link>
                <button
                  type="button"
                  className="ap-dropdown-item danger"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={15} />
                  <span>تسجيل الخروج</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="ap-main">
        {/* Hero Section مختصر وأنيق */}
        <section className="ap-hero-card">
          <div className="ap-hero-left">
            <div className="ap-hero-icon">
              <ShieldCheck size={20} color="#ffffff" />
            </div>
            <div className="ap-hero-text">
              <div className="ap-hero-title-row">
                <h1>لوحة الإدارة</h1>
                <span className="ap-role-badge">
                  {isAdmin ? 'Super Admin' : 'Moderator'}
                </span>
              </div>
              <p>مراجعة التطبيقات، المستخدمون، التصنيفات، والبلاغات</p>
            </div>
          </div>

          <button type="button" onClick={refreshAll} className="ap-refresh-btn" title="تحديث البيانات">
            <RefreshCw size={13} />
            <span>تحديث</span>
          </button>
        </section>

        {/* رسالة تنبيه العمليات */}
        {message && (
          <div className={`dev-form-feedback-alert ${message.type}`} style={{ marginBottom: '0.85rem' }}>
            {message.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage(null)}
              style={{ marginRight: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Statistics: شبكة من عمودين على الهاتف من API الفعلي */}
        <section className="ap-stats-grid" aria-label="إحصائيات المنصة">
          <div className="ap-stat-card">
            <div className="ap-stat-icon" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#34d399' }}>
              <Package size={18} />
            </div>
            <div className="ap-stat-meta">
              <span>المنشورة</span>
              <strong>{platformStats ? platformStats.pwas?.published ?? 0 : '—'}</strong>
            </div>
          </div>

          <div className="ap-stat-card">
            <div className="ap-stat-icon" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24' }}>
              <Clock size={18} />
            </div>
            <div className="ap-stat-meta">
              <span>قيد المراجعة</span>
              <strong>{platformStats ? platformStats.pwas?.pending ?? pendingApps.length : pendingApps.length}</strong>
            </div>
          </div>

          <div className="ap-stat-card">
            <div className="ap-stat-icon" style={{ background: 'rgba(59, 130, 246, 0.18)', color: '#60a5fa' }}>
              <Users size={18} />
            </div>
            <div className="ap-stat-meta">
              <span>المستخدمون</span>
              <strong>{platformStats ? platformStats.users?.total ?? usersList.length : usersList.length}</strong>
            </div>
          </div>

          <div className="ap-stat-card">
            <div className="ap-stat-icon" style={{ background: 'rgba(168, 85, 247, 0.18)', color: '#c084fc' }}>
              <Download size={18} />
            </div>
            <div className="ap-stat-meta">
              <span>التثبيتات</span>
              <strong>{platformStats ? platformStats.engagement?.total_installs ?? 0 : '—'}</strong>
            </div>
          </div>
        </section>

        {/* Admin Sections: بطاقات Grid بعمودين */}
        <section className="ap-sections-grid" aria-label="أقسام الإدارة">
          <button type="button" className={`ap-section-card ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>
            <div className="ap-section-card-top">
              <Clock size={17} color="#fbbf24" />
              <span className="ap-section-count">{pendingApps.length}</span>
            </div>
            <strong>التطبيقات المعلقة</strong>
            <span className="ap-sec-desc">اعتماد أو رفض الطلبات</span>
          </button>

          <button type="button" className={`ap-section-card ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <div className="ap-section-card-top">
              <Users size={17} color="#60a5fa" />
              <span className="ap-section-count">{usersList.length}</span>
            </div>
            <strong>المستخدمون</strong>
            <span className="ap-sec-desc">التوثيق وتفعيل الحسابات</span>
          </button>

          <button type="button" className={`ap-section-card ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
            <div className="ap-section-card-top">
              <Grid size={17} color="#34d399" />
              <span className="ap-section-count">{categories.length}</span>
            </div>
            <strong>التصنيفات</strong>
            <span className="ap-sec-desc">إضافة وتنظيم الأقسام</span>
          </button>

          <button type="button" className={`ap-section-card ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
            <div className="ap-section-card-top">
              <Flag size={17} color="#f87171" />
              <span className="ap-section-count">{reportsList.filter((r) => r.status === 'pending').length}</span>
            </div>
            <strong>البلاغات</strong>
            <span className="ap-sec-desc">مراجعة بلاغات المحتوى</span>
          </button>

          <button type="button" className={`ap-section-card ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
            <div className="ap-section-card-top">
              <BarChart3 size={17} color="#c084fc" />
              <span className="ap-section-count">KPI</span>
            </div>
            <strong>الإحصائيات</strong>
            <span className="ap-sec-desc">مؤشرات أداء المنصة</span>
          </button>
        </section>

        {/* 1. تبويب التطبيقات المعلقة */}
        {activeTab === 'pending' && (
          <section className="ap-panel">
            <div className="ap-panel-head">
              <h2>التطبيقات المنتظرة للمراجعة</h2>
              <button type="button" onClick={fetchPending} className="ap-btn" style={{ minHeight: '34px', padding: '0.3rem 0.65rem' }}>
                <RefreshCw size={13} />
                <span>تحديث</span>
              </button>
            </div>

            <div className="ap-search-row">
              <div className="ap-search-input-wrap">
                <Search size={15} color="#94a3b8" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="ابحث باسم التطبيق أو المطور..."
                  value={pendingSearch}
                  onChange={(e) => setPendingSearch(e.target.value)}
                />
              </div>
            </div>

            {pendingLoading ? (
              <div className="dev-loading-state">
                <div className="dev-spinner" />
                <span>جاري جلب التطبيقات المعلقة...</span>
              </div>
            ) : filteredPendingApps.length === 0 ? (
              <div className="dev-empty-apps-state">
                <CheckCircle2 size={44} color="#10b981" style={{ margin: '0 auto 0.75rem' }} />
                <h3 style={{ color: '#f8fafc' }}>لا توجد طلبات معلقة حالياً</h3>
                <p style={{ color: '#94a3b8' }}>تمت مراجعة جميع التطبيقات المقدمة.</p>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="ap-mobile-list">
                  {filteredPendingApps.map((app) => (
                    <div key={app.id} className="ap-item-card">
                      <div className="ap-item-top">
                        <img
                          src={app.icon_url || getFallbackIcon(app.name)}
                          alt={app.name}
                          className="ap-item-icon"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = getFallbackIcon(app.name);
                          }}
                        />
                        <div className="ap-item-meta">
                          <h3>{app.name}</h3>
                          <p>{app.short_description}</p>
                        </div>
                      </div>

                      <div className="ap-item-tags">
                        <span className="ap-tag">{app.category?.name_ar || app.category?.name || 'عام'}</span>
                        <span className="ap-tag">@{app.developer?.username || 'developer'}</span>
                        <a href={app.start_url} target="_blank" rel="noopener noreferrer" className="ap-tag" style={{ color: '#60a5fa', textDecoration: 'none' }}>
                          فتح الرابط ↗
                        </a>
                      </div>

                      <div className="ap-item-actions">
                        <button
                          type="button"
                          disabled={actionLoading === app.id}
                          onClick={() => handleApprove(app.id)}
                          className="ap-btn approve"
                        >
                          <Check size={14} />
                          <span>قبول</span>
                        </button>
                        <button type="button" onClick={() => setInspectPwa(app)} className="ap-btn">
                          <Eye size={14} />
                          <span>فحص</span>
                        </button>
                        <button
                          type="button"
                          disabled={actionLoading === app.id}
                          onClick={() => {
                            setRejectId(app.id);
                            setRejectReason('');
                          }}
                          className="ap-btn reject"
                        >
                          <X size={14} />
                          <span>رفض</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="ap-desktop-table">
                  <table className="dev-custom-table">
                    <thead>
                      <tr>
                        <th>التطبيق</th>
                        <th>المطور</th>
                        <th>التصنيف</th>
                        <th>الروابط</th>
                        <th style={{ textAlign: 'left' }}>الإجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPendingApps.map((app) => (
                        <tr key={app.id} className="dev-table-row">
                          <td>
                            <div className="app-cell-info">
                              <img src={app.icon_url || getFallbackIcon(app.name)} alt={app.name} className="app-cell-icon" />
                              <div>
                                <strong className="app-cell-name">{app.name}</strong>
                                <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>{app.short_description}</p>
                              </div>
                            </div>
                          </td>
                          <td>@{app.developer?.username || 'developer'}</td>
                          <td><span className="ap-tag">{app.category?.name_ar || app.category?.name || 'عام'}</span></td>
                          <td>
                            <a href={app.start_url} target="_blank" rel="noopener noreferrer" className="trust-site-link">
                              <span>التشغيل</span>
                              <ExternalLink size={12} />
                            </a>
                          </td>
                          <td>
                            <div className="row-actions-group">
                              <button type="button" onClick={() => setInspectPwa(app)} className="ap-btn" style={{ minHeight: '32px' }}>فحص</button>
                              <button type="button" disabled={actionLoading === app.id} onClick={() => handleApprove(app.id)} className="ap-btn approve" style={{ minHeight: '32px' }}>قبول ونشر</button>
                              <button type="button" disabled={actionLoading === app.id} onClick={() => { setRejectId(app.id); setRejectReason(''); }} className="ap-btn reject" style={{ minHeight: '32px' }}>رفض</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {/* 2. تبويب المستخدمين */}
        {activeTab === 'users' && (
          <section className="ap-panel">
            <div className="ap-panel-head">
              <h2>إدارة المستخدمين ({filteredUsers.length})</h2>
            </div>

            <div className="ap-search-row">
              <div className="ap-search-input-wrap" style={{ flex: 1 }}>
                <Search size={15} color="#94a3b8" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="ابحث بالاسم أو البريد أو اسم المستخدم..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto' }}>
                {(['all', 'developer', 'user', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`ap-btn ${userRoleFilter === r ? 'primary' : ''}`}
                    style={{ minHeight: '34px', padding: '0.25rem 0.65rem', whiteSpace: 'nowrap' }}
                    onClick={() => setUserRoleFilter(r)}
                  >
                    {r === 'all' ? 'الكل' : r === 'developer' ? 'المطورون' : r === 'user' ? 'المستخدمون' : 'المديرون'}
                  </button>
                ))}
              </div>
            </div>

            {usersLoading ? (
              <div className="dev-loading-state"><div className="dev-spinner" /><span>جاري جلب المستخدمين...</span></div>
            ) : filteredUsers.length === 0 ? (
              <div className="dev-empty-apps-state"><p style={{ color: '#94a3b8' }}>لا يوجد مستخدمون مطابقون للبحث.</p></div>
            ) : (
              <>
                <div className="ap-mobile-list">
                  {filteredUsers.map((u) => (
                    <div key={u.id} className="ap-item-card">
                      <div className="ap-item-meta">
                        <h3>{u.full_name || `${u.first_name} ${u.last_name}`}</h3>
                        <p>{u.email} • @{u.username}</p>
                      </div>
                      <div className="ap-item-tags">
                        <span className="ap-tag">{u.roles?.join('، ') || 'user'}</span>
                        <span className={`ap-tag ${u.is_verified ? 'ok' : 'warn'}`}>{u.is_verified ? 'موثق' : 'غير موثق'}</span>
                        <span className={`ap-tag ${u.is_active ? 'ok' : 'danger'}`}>{u.is_active ? 'نشط' : 'معطل'}</span>
                      </div>
                      <div className="ap-item-actions" style={{ gridTemplateColumns: '1fr 1fr' }}>
                        <button type="button" onClick={() => handleToggleVerifyUser(u.id)} className="ap-btn">
                          <UserCheck size={14} />
                          <span>{u.is_verified ? 'إلغاء التوثيق' : 'توثيق'}</span>
                        </button>
                        <button type="button" onClick={() => handleToggleActiveUser(u.id)} className={`ap-btn ${u.is_active ? 'reject' : 'approve'}`}>
                          <UserX size={14} />
                          <span>{u.is_active ? 'تعطيل' : 'تفعيل'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="ap-desktop-table">
                  <table className="dev-custom-table">
                    <thead>
                      <tr>
                        <th>المستخدم</th>
                        <th>البريد الإلكتروني</th>
                        <th>الدور</th>
                        <th>الحالة</th>
                        <th style={{ textAlign: 'left' }}>الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="dev-table-row">
                          <td><strong>{u.full_name || `${u.first_name} ${u.last_name}`}</strong> <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>@{u.username}</span></td>
                          <td>{u.email}</td>
                          <td><span className="ap-tag">{u.roles?.join(', ') || 'user'}</span></td>
                          <td>
                            <span className={`ap-tag ${u.is_active ? 'ok' : 'danger'}`}>{u.is_active ? 'نشط' : 'معطل'}</span>
                          </td>
                          <td>
                            <div className="row-actions-group">
                              <button type="button" onClick={() => handleToggleVerifyUser(u.id)} className="ap-btn" style={{ minHeight: '32px' }}>
                                {u.is_verified ? 'إلغاء التوثيق' : 'توثيق'}
                              </button>
                              <button type="button" onClick={() => handleToggleActiveUser(u.id)} className={`ap-btn ${u.is_active ? 'reject' : 'approve'}`} style={{ minHeight: '32px' }}>
                                {u.is_active ? 'تعطيل' : 'تفعيل'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {/* 3. تبويب التصنيفات */}
        {activeTab === 'categories' && (
          <section className="ap-panel">
            <div className="ap-panel-head">
              <h2>التصنيفات ({categories.length})</h2>
              <button type="button" onClick={() => setShowAddCatModal(true)} className="ap-btn primary" style={{ minHeight: '36px', padding: '0.35rem 0.85rem' }}>
                <Plus size={14} />
                <span>إضافة تصنيف</span>
              </button>
            </div>

            {catLoading ? (
              <div className="dev-loading-state"><div className="dev-spinner" /><span>جاري تحميل التصنيفات...</span></div>
            ) : (
              <div className="ap-stats-grid">
                {categories.map((c) => (
                  <div key={c.id} className="ap-item-card" style={{ gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.9rem', color: '#f8fafc' }}>{c.name_ar}</strong>
                      <span className="ap-tag ok">نشط</span>
                    </div>
                    <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{c.name} • {c.slug}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4. تبويب البلاغات */}
        {activeTab === 'reports' && (
          <section className="ap-panel">
            <div className="ap-panel-head">
              <h2>بلاغات المحتوى ({reportsList.length})</h2>
              <button type="button" onClick={fetchReports} className="ap-btn" style={{ minHeight: '34px', padding: '0.3rem 0.65rem' }}>
                <RefreshCw size={13} />
                <span>تحديث</span>
              </button>
            </div>

            {reportsLoading ? (
              <div className="dev-loading-state"><div className="dev-spinner" /><span>جاري تحميل البلاغات...</span></div>
            ) : reportsList.length === 0 ? (
              <div className="dev-empty-apps-state">
                <CheckCircle2 size={44} color="#10b981" style={{ margin: '0 auto 0.75rem' }} />
                <h3 style={{ color: '#f8fafc' }}>لا توجد بلاغات مسجلة</h3>
                <p style={{ color: '#94a3b8' }}>سيظهر هنا أي بلاغ يرسله المستخدمون على المراجعات.</p>
              </div>
            ) : (
              <div className="ap-mobile-list" style={{ display: 'flex' }}>
                {reportsList.map((rep) => (
                  <div key={rep.id} className="ap-item-card">
                    <div className="ap-item-meta">
                      <h3>{rep.review?.pwa?.name || `مراجعة #${rep.review_id}`}</h3>
                      <p style={{ color: '#f87171' }}>{rep.reason}</p>
                    </div>
                    <div className="ap-item-tags">
                      <span className="ap-tag">@{rep.reporter?.username || 'مستخدم'}</span>
                      <span className={`ap-tag ${rep.status === 'pending' ? 'warn' : 'ok'}`}>
                        {rep.status === 'pending' ? 'قيد المعالجة' : rep.status === 'resolved' ? 'تمت المعالجة' : 'مُغلق'}
                      </span>
                    </div>
                    {rep.status === 'pending' && (
                      <div className="ap-item-actions" style={{ gridTemplateColumns: '1fr 1fr' }}>
                        <button type="button" onClick={() => handleResolveReport(rep.id, 'resolved')} className="ap-btn approve">
                          معالجة
                        </button>
                        <button type="button" onClick={() => handleResolveReport(rep.id, 'dismissed')} className="ap-btn">
                          إغلاق البلاغ
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 5. تبويب الإحصائيات التفصيلية */}
        {activeTab === 'stats' && (
          <section className="ap-panel">
            <div className="ap-panel-head">
              <h2>إحصائيات المنصة التفصيلية</h2>
            </div>
            {!platformStats ? (
              <div className="dev-loading-state"><div className="dev-spinner" /><span>جاري تحميل الإحصائيات...</span></div>
            ) : (
              <div className="ap-stats-grid">
                <div className="ap-stat-card">
                  <div className="ap-stat-meta"><span>إجمالي التطبيقات</span><strong>{platformStats.pwas?.total ?? 0}</strong></div>
                </div>
                <div className="ap-stat-card">
                  <div className="ap-stat-meta"><span>المرفوضة</span><strong>{platformStats.pwas?.rejected ?? 0}</strong></div>
                </div>
                <div className="ap-stat-card">
                  <div className="ap-stat-meta"><span>المطورون الموثقون</span><strong>{platformStats.users?.verified_developers ?? 0}</strong></div>
                </div>
                <div className="ap-stat-card">
                  <div className="ap-stat-meta"><span>إجمالي التقييمات</span><strong>{platformStats.engagement?.total_reviews ?? 0}</strong></div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* شريط تنقل سفلي ثابت للهاتف */}
      <nav className="ap-bottom-nav" aria-label="تنقل لوحة الإدارة">
        <button type="button" className={`ap-bottom-btn ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>
          <Clock size={18} />
          <span>المعلقة</span>
        </button>
        <button type="button" className={`ap-bottom-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={18} />
          <span>المستخدمون</span>
        </button>
        <button type="button" className={`ap-bottom-btn ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>
          <Grid size={18} />
          <span>التصنيفات</span>
        </button>
        <button type="button" className={`ap-bottom-btn ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
          <Flag size={18} />
          <span>البلاغات</span>
        </button>
        <button type="button" className={`ap-bottom-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
          <BarChart3 size={18} />
          <span>الإحصائيات</span>
        </button>
      </nav>

      {/* نافذة رفض التطبيق */}
      {rejectId !== null && (
        <div className="modal-backdrop-overlay" onClick={() => setRejectId(null)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '440px', background: '#0f172a', color: '#f8fafc' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3 className="modal-title" style={{ color: '#f8fafc' }}>رفض التطبيق</h3>
              <button type="button" onClick={() => setRejectId(null)} className="modal-close-icon-btn"><X size={18} /></button>
            </div>
            <form onSubmit={handleReject} className="dev-modal-form-body">
              <div className="form-group-item">
                <label className="form-item-label">سبب الرفض *</label>
                <textarea
                  required
                  rows={3}
                  className="form-text-input"
                  placeholder="اكتب سبب الرفض بوضوح للمطور..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
              <div className="modal-footer-row" style={{ marginTop: '1rem' }}>
                <button type="submit" disabled={actionLoading === rejectId} className="ap-btn reject">تأكيد الرفض</button>
                <button type="button" onClick={() => setRejectId(null)} className="ap-btn">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نافذة فحص تفاصيل التطبيق */}
      {inspectPwa && (
        <div className="modal-backdrop-overlay" onClick={() => setInspectPwa(null)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '520px', background: '#0f172a', color: '#f8fafc' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3 className="modal-title" style={{ color: '#f8fafc' }}>{inspectPwa.name}</h3>
              <button type="button" onClick={() => setInspectPwa(null)} className="modal-close-icon-btn"><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.86rem' }}>
              <p style={{ margin: 0, color: '#cbd5e1' }}>{inspectPwa.description || inspectPwa.short_description}</p>
              <a href={inspectPwa.start_url} target="_blank" rel="noopener noreferrer" className="trust-site-link">
                رابط التشغيل: {inspectPwa.start_url} <ExternalLink size={12} />
              </a>
              <a href={inspectPwa.manifest_url} target="_blank" rel="noopener noreferrer" className="trust-site-link">
                رابط المانيفست: {inspectPwa.manifest_url} <ExternalLink size={12} />
              </a>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => handleApprove(inspectPwa.id)} className="ap-btn approve">قبول ونشر</button>
                <button type="button" onClick={() => { setRejectId(inspectPwa.id); setInspectPwa(null); }} className="ap-btn reject">رفض</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة إضافة تصنيف */}
      {showAddCatModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowAddCatModal(false)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '440px', background: '#0f172a', color: '#f8fafc' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3 className="modal-title" style={{ color: '#f8fafc' }}>إضافة تصنيف جديد</h3>
              <button type="button" onClick={() => setShowAddCatModal(false)} className="modal-close-icon-btn"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddCategory} className="dev-modal-form-body">
              <div className="form-group-item">
                <label className="form-item-label">اسم التصنيف بالعربية *</label>
                <input type="text" required className="form-text-input" placeholder="مثال: الذكاء الاصطناعي" value={newCatNameAr} onChange={(e) => setNewCatNameAr(e.target.value)} />
              </div>
              <div className="form-group-item">
                <label className="form-item-label">اسم التصنيف بالإنجليزية *</label>
                <input type="text" required className="form-text-input" placeholder="e.g. AI Tools" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
              </div>
              <div className="form-group-item">
                <label className="form-item-label">الاسم المستعار (اختياري)</label>
                <input type="text" className="form-text-input" placeholder="ai-tools" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} />
              </div>
              <div className="modal-footer-row" style={{ marginTop: '1rem' }}>
                <button type="submit" disabled={catSubmitting} className="ap-btn primary">{catSubmitting ? 'جاري الحفظ...' : 'إضافة التصنيف'}</button>
                <button type="button" onClick={() => setShowAddCatModal(false)} className="ap-btn">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
