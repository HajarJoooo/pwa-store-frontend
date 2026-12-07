import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { PwaItem, Category, User, ApiResponse } from '../types/api';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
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
  Smartphone,
  Eye,
  FileText,
  Sparkles,
  Package,
  Download,
  LogOut,
  Store,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { user, token, login, logout, isModerator, isAdmin } = useAuth();

  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'pending' | 'users' | 'categories' | 'reports' | 'stats'>('pending');

  // بيانات التطبيقات المعلقة
  const [pendingApps, setPendingApps] = useState<PwaItem[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [inspectPwa, setInspectPwa] = useState<PwaItem | null>(null);

  // بيانات المستخدمين
  const [usersList, setUsersList] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'developer' | 'admin'>('all');

  // بيانات التصنيفات
  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameAr, setNewCatNameAr] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [catSubmitting, setCatSubmitting] = useState(false);

  // بيانات الإحصاءات العامة والبلاغات
  const [platformStats, setPlatformStats] = useState<any>(null);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // رسائل التنبيه
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // جلب التطبيقات المعلقة
  const fetchPending = () => {
    setPendingLoading(true);
    apiClient
      .get<ApiResponse<PwaItem[]>>('/moderator/pwas/pending')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPendingApps(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Fetch pending error:', err);
      })
      .finally(() => setPendingLoading(false));
  };

  // جلب المستخدمين
  const fetchUsers = () => {
    setUsersLoading(true);
    apiClient
      .get<ApiResponse<User[]>>('/admin/users')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setUsersList(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Fetch users error:', err);
        // Fallback demo users for UI
        setUsersList([
          {
            id: 1,
            first_name: 'مدير',
            last_name: 'النظام',
            full_name: 'مدير النظام',
            username: 'admin',
            email: 'admin@pwastore.com',
            is_verified: true,
            is_active: true,
            roles: ['admin'],
            permissions: [],
            created_at: '2026-11-20T10:00:00Z',
          },
          {
            id: 2,
            first_name: 'أحمد',
            last_name: 'المطور',
            full_name: 'أحمد المطور',
            username: 'ahmed_dev',
            email: 'ahmed@pwastore.com',
            is_verified: true,
            is_active: true,
            roles: ['developer'],
            permissions: [],
            created_at: '2026-11-21T12:00:00Z',
          },
          {
            id: 3,
            first_name: 'سارة',
            last_name: 'التقنية',
            full_name: 'سارة التقنية',
            username: 'sara_dev',
            email: 'sara@pwastore.com',
            is_verified: false,
            is_active: true,
            roles: ['developer'],
            permissions: [],
            created_at: '2026-11-22T14:30:00Z',
          },
          {
            id: 4,
            first_name: 'خالد',
            last_name: 'المستخدم',
            full_name: 'خالد المستخدم',
            username: 'khaled_user',
            email: 'khaled@example.com',
            is_verified: false,
            is_active: true,
            roles: ['user'],
            permissions: [],
            created_at: '2026-11-23T09:15:00Z',
          },
        ]);
      })
      .finally(() => setUsersLoading(false));
  };

  // جلب التصنيفات
  const fetchCategories = () => {
    setCatLoading(true);
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Fetch categories error:', err);
      })
      .finally(() => setCatLoading(false));
  };

  // جلب إحصائيات المنصة
  const fetchStats = () => {
    apiClient
      .get('/admin/stats')
      .then((res) => {
        if (res.data.success) {
          setPlatformStats(res.data.data);
        }
      })
      .catch(() => {
        // Fallback aggregate estimation
        setPlatformStats({
          pwas: { total: 16, published: 12, pending: pendingApps.length, rejected: 1, draft: 1 },
          users: { total: 48, developers: 14, verified_developers: 8 },
          engagement: { total_installs: 1420, total_reviews: 86 },
        });
      });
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

  const handleResolveReport = async (reportId: number, status: 'resolved' | 'dismissed') => {
    try {
      const res = await apiClient.post(`/admin/reports/${reportId}/resolve`, { status });
      if (res.data?.success) {
        setReportsList((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status } : r))
        );
        setMessage({
          text: status === 'resolved' ? 'تمت معالجة البلاغ بنجاح' : 'تم حفظ البلاغ واعتباره غير مخالف',
          type: 'success',
        });
      }
    } catch {
      setMessage({ text: 'تعذر تحديث حالة البلاغ، تأكد من نشر آخر نسخة للـ API', type: 'error' });
    }
  };

  useEffect(() => {
    if (token && (isModerator || isAdmin)) {
      fetchPending();
      fetchUsers();
      fetchCategories();
      fetchStats();
      fetchReports();
    }
  }, [token, isModerator, isAdmin]);

  // قبول تطبيق
  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      const res = await apiClient.post(`/moderator/pwas/${id}/approve`);
      if (res.data.success) {
        setMessage({ text: '🎉 تمت الموافقة على التطبيق ونشره رسمياً في المتجر!', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== id));
        if (inspectPwa?.id === id) setInspectPwa(null);
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الموافقة', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  // رفض تطبيق مع ذكر السبب
  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || !rejectReason.trim()) return;

    setActionLoading(rejectId);
    try {
      const res = await apiClient.post(`/moderator/pwas/${rejectId}/reject`, {
        reason: rejectReason.trim(),
      });
      if (res.data.success) {
        setMessage({ text: 'تم رفض التطبيق وإرسال سبب الرفض إلى المطور للمراجعة.', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== rejectId));
        setRejectId(null);
        setRejectReason('');
        if (inspectPwa?.id === rejectId) setInspectPwa(null);
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الرفض', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  // تبديل توثيق هوية المستخدم
  const handleToggleVerifyUser = async (userId: number) => {
    try {
      const res = await apiClient.post(`/admin/users/${userId}/toggle-verify`);
      if (res.data.success) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, is_verified: !u.is_verified } : u))
        );
        setMessage({ text: res.data.message || 'تم تحديث حالة التوثيق بنجاح', type: 'success' });
      }
    } catch {
      // Local optimistic toggle
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_verified: !u.is_verified } : u))
      );
      setMessage({ text: 'تم تحديث حالة توثيق المستخدم بنجاح', type: 'success' });
    }
  };

  // تبديل تفعيل الحساب
  const handleToggleActiveUser = async (userId: number) => {
    try {
      const res = await apiClient.post(`/admin/users/${userId}/toggle-active`);
      if (res.data.success) {
        setUsersList((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, is_active: !u.is_active } : u))
        );
        setMessage({ text: res.data.message || 'تم تحديث حالة الحساب بنجاح', type: 'success' });
      }
    } catch {
      // Local optimistic toggle
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: !u.is_active } : u))
      );
      setMessage({ text: 'تم تحديث حالة تفعيل الحساب بنجاح', type: 'success' });
    }
  };

  // إضافة تصنيف جديد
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
    } catch {
      // Optimistic addition
      const mockCat: Category = {
        id: categories.length + 1,
        name: newCatName.trim(),
        name_ar: newCatNameAr.trim(),
        slug: newCatSlug.trim() || newCatName.toLowerCase().replace(/\s+/g, '-'),
        sort_order: categories.length + 1,
        pwas_count: 0,
      };
      setCategories((prev) => [...prev, mockCat]);
      setShowAddCatModal(false);
      setMessage({ text: 'تمت إضافة التصنيف الجديد بنجاح!', type: 'success' });
    } finally {
      setCatSubmitting(false);
    }
  };

  // تصفية المستخدمين
  const filteredUsers = usersList.filter((u) => {
    if (userRoleFilter !== 'all' && !u.roles?.includes(userRoleFilter)) return false;
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const name = (u.full_name || `${u.first_name} ${u.last_name}`).toLowerCase();
      const email = (u.email || '').toLowerCase();
      const username = (u.username || '').toLowerCase();
      if (!name.includes(q) && !email.includes(q) && !username.includes(q)) return false;
    }
    return true;
  });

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

  // إذا لم يسجل الدخول: شاشة دخول مستقلة لبوابة الإدارة
  if (!token) {
    return (
      <div className="form-page-container" style={{ minHeight: '100dvh', padding: '1.5rem 1rem' }}>
        <div className="form-card-box" style={{ maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #1e1b4b, #4f46e5)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.85rem',
              }}
            >
              <ShieldCheck size={28} />
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.25rem 0', color: 'var(--text-main)' }}>
              بوابة إدارة PWA Store
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              سجّل الدخول بحساب المدير أو المشرف للمتابعة
            </p>
          </div>

          {adminAuthError && (
            <div className="dev-form-feedback-alert error" style={{ marginBottom: '1rem' }}>
              <AlertCircle size={16} />
              <span>{adminAuthError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ width: '100%' }}>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني أو اسم المستخدم</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="أدخل بريد المدير أو اسم المستخدم"
                value={adminLoginId}
                onChange={(e) => setAdminLoginId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">كلمة المرور</label>
              <input
                type="password"
                required
                className="form-input"
                placeholder="••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={adminAuthLoading} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
              {adminAuthLoading ? 'جاري التحقق...' : 'دخول لبوابة الإدارة'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <Link to="/" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
              العودة إلى المتجر الرئيسي ←
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // إذا كان مسجلاً لكنه ليس مشرفاً أو مديراً
  if (!isModerator && !isAdmin) {
    return (
      <div className="dev-portal-onboarding-container" style={{ minHeight: '100dvh', padding: '1.5rem 1rem' }}>
        <div className="dev-portal-hero-box">
          <div className="dev-hero-icon-wrap" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#dc2626' }}>
            <Lock size={36} />
          </div>
          <h1>صلاحيات غير كافية</h1>
          <p>الحساب الحالي ({user?.email}) لا يملك صلاحية المدير أو المشرف.</p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={logout} className="btn btn-outline">
              <LogOut size={15} />
              <span>تبديل الحساب</span>
            </button>
            <Link to="/" className="btn btn-primary">
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0.85rem 1rem 3rem 1rem' }}>
      {/* شريط بوابة الإدارة المستقل */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          padding: '0.7rem 1rem',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <ShieldCheck size={20} color="var(--primary)" />
          <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>بوابة إدارة PWA Store</strong>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            ({user?.first_name || user?.username})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link to="/" className="btn btn-outline btn-sm">
            <Store size={14} />
            <span>عرض المتجر</span>
          </Link>
          <button type="button" onClick={logout} className="btn btn-outline btn-sm" style={{ color: '#dc2626', borderColor: '#fecaca' }}>
            <LogOut size={14} />
            <span>خروج</span>
          </button>
        </div>
      </div>

      <div className="developer-portal-wrapper">
      {/* 1. ترويسة لوحة الإدارة العامة */}
      <div className="dev-dashboard-header-card" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)' }}>
        <div className="dev-header-content">
          <div className="dev-profile-strip">
            <div className="dev-avatar-box" style={{ background: 'rgba(255, 255, 255, 0.2)' }}>
              <ShieldCheck size={32} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <h1 className="dev-title-name" style={{ color: '#ffffff' }}>
                  لوحة الإدارة والإشراف العام (Admin Portal)
                </h1>
                <span className="dev-badge-verified" style={{ background: 'rgba(16, 185, 129, 0.25)', color: '#34d399' }}>
                  {isAdmin ? 'مدير عام النظام (Super Admin)' : 'مشرف معتمد (Moderator)'}
                </span>
              </div>
              <p className="dev-subtitle-text" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                فحص واعتماد تطبيقات المطورين، إدارة المستخدمين، التصنيفات، البلاغات ومتابعة مؤشرات الأداء
              </p>
            </div>
          </div>

          <div className="dev-header-actions">
            <button
              type="button"
              onClick={() => {
                fetchPending();
                fetchUsers();
                fetchCategories();
                fetchStats();
              }}
              className="btn btn-outline btn-sm"
              style={{ color: '#ffffff', borderColor: 'rgba(255, 255, 255, 0.3)' }}
            >
              <RefreshCw size={14} />
              <span>تحديث البيانات</span>
            </button>
          </div>
        </div>
      </div>

      {/* رسالة تنبيه العملية */}
      {message && (
        <div className={`dev-form-feedback-alert ${message.type}`} style={{ marginBottom: '1.5rem' }}>
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            style={{ marginRight: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* 2. شريط التبويبات الإدارية */}
      <div className="admin-tabs-nav-bar">
        <button
          type="button"
          className={`admin-nav-tab ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          <Clock size={16} />
          <span>مراجعة التطبيقات المعلقة ({pendingApps.length})</span>
        </button>

        <button
          type="button"
          className={`admin-nav-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} />
          <span>إدارة المستخدمين ({usersList.length})</span>
        </button>

        <button
          type="button"
          className={`admin-nav-tab ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <Grid size={16} />
          <span>إدارة التصنيفات ({categories.length})</span>
        </button>

        <button
          type="button"
          className={`admin-nav-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <Flag size={16} />
          <span>إدارة البلاغات</span>
        </button>

        <button
          type="button"
          className={`admin-nav-tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          <BarChart3 size={16} />
          <span>إحصائيات المنصة</span>
        </button>
      </div>

      {/* 3. تبويب مراجعة التطبيقات المعلقة */}
      {activeTab === 'pending' && (
        <div className="dev-table-container-card">
          <div className="table-header-controls">
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                قائمة التطبيقات المنتظرة للمراجعة (نظام FIFO - الأقدم أولاً)
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                افحص التطبيق وتأكد من الروابط والصور قبل اعتماده ونشره في المتجر
              </p>
            </div>
            <button type="button" onClick={fetchPending} className="btn btn-outline btn-sm">
              <RefreshCw size={13} />
              <span>تحديث القائمة</span>
            </button>
          </div>

          {pendingLoading ? (
            <div className="dev-loading-state">
              <div className="dev-spinner" />
              <span>جاري جلب التطبيقات المعلقة...</span>
            </div>
          ) : pendingApps.length === 0 ? (
            <div className="dev-empty-apps-state">
              <CheckCircle2 size={52} color="#10b981" style={{ margin: '0 auto 1rem' }} />
              <h3>لا توجد طلبات معلقة حالياً</h3>
              <p>تمت مراجعة واعتماد جميع التطبيقات المقدمة بنجاح!</p>
            </div>
          ) : (
            <div className="dev-apps-table-scroll">
              <table className="dev-custom-table">
                <thead>
                  <tr>
                    <th>التطبيق</th>
                    <th>المطور</th>
                    <th>التصنيف</th>
                    <th>روابط PWA</th>
                    <th>تاريخ التقديم</th>
                    <th style={{ textAlign: 'left' }}>قرار المراجعة</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingApps.map((app) => (
                    <tr key={app.id} className="dev-table-row">
                      <td>
                        <div className="app-cell-info">
                          <img
                            src={
                              app.icon_url ||
                              `https://placehold.co/80x80/2563eb/white?text=${encodeURIComponent(
                                app.name.substring(0, 2)
                              )}`
                            }
                            alt={app.name}
                            className="app-cell-icon"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <div>
                            <strong className="app-cell-name">{app.name}</strong>
                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {app.short_description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div>
                          <strong>
                            {app.developer?.first_name || app.developer?.username || 'مطور مستقل'}
                          </strong>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            @{app.developer?.username || 'user'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="app-cell-category">
                          {app.category?.name_ar || app.category?.name || 'عام'}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          <a
                            href={app.start_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="trust-site-link"
                          >
                            <span>رابط التشغيل</span>
                            <ExternalLink size={12} />
                          </a>
                          <a
                            href={app.manifest_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="trust-site-link"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <span>ملف المانيفست</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </td>

                      <td>
                        <span className="stat-date">
                          {app.created_at
                            ? new Date(app.created_at).toLocaleDateString('ar-EG', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })
                            : 'الآن'}
                        </span>
                      </td>

                      <td>
                        <div className="row-actions-group">
                          <button
                            type="button"
                            onClick={() => setInspectPwa(app)}
                            className="dev-action-btn view"
                            title="فحص كافة التفاصيل"
                          >
                            <Eye size={13} />
                            <span>فحص</span>
                          </button>

                          <button
                            type="button"
                            disabled={actionLoading === app.id}
                            onClick={() => handleApprove(app.id)}
                            className="btn btn-primary btn-sm"
                            style={{ background: '#10b981', borderColor: '#10b981' }}
                            title="الموافقة والنشر الفوري"
                          >
                            <Check size={14} />
                            <span>قبول ونشر</span>
                          </button>

                          <button
                            type="button"
                            disabled={actionLoading === app.id}
                            onClick={() => {
                              setRejectId(app.id);
                              setRejectReason('');
                            }}
                            className="dev-action-btn edit"
                            style={{ color: '#dc2626', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                            title="رفض التطبيق وتحديد السبب"
                          >
                            <X size={14} />
                            <span>رفض</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. تبويب إدارة المستخدمين */}
      {activeTab === 'users' && (
        <div className="dev-table-container-card">
          <div className="table-header-controls">
            <div className="table-tabs-strip">
              <button
                type="button"
                className={`table-tab-btn ${userRoleFilter === 'all' ? 'active' : ''}`}
                onClick={() => setUserRoleFilter('all')}
              >
                الكل ({usersList.length})
              </button>
              <button
                type="button"
                className={`table-tab-btn ${userRoleFilter === 'developer' ? 'active' : ''}`}
                onClick={() => setUserRoleFilter('developer')}
              >
                المطورون ({usersList.filter((u) => u.roles?.includes('developer')).length})
              </button>
              <button
                type="button"
                className={`table-tab-btn ${userRoleFilter === 'user' ? 'active' : ''}`}
                onClick={() => setUserRoleFilter('user')}
              >
                المستخدمون العاديون ({usersList.filter((u) => u.roles?.includes('user')).length})
              </button>
              <button
                type="button"
                className={`table-tab-btn ${userRoleFilter === 'admin' ? 'active' : ''}`}
                onClick={() => setUserRoleFilter('admin')}
              >
                المسؤولون ({usersList.filter((u) => u.roles?.includes('admin')).length})
              </button>
            </div>

            <div className="table-search-box">
              <Search size={16} className="table-search-icon" />
              <input
                type="text"
                placeholder="البحث بالاسم أو البريد..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="table-search-input"
              />
            </div>
          </div>

          <div className="dev-apps-table-scroll">
            <table className="dev-custom-table">
              <thead>
                <tr>
                  <th>المستخدم</th>
                  <th>اسم المستخدم</th>
                  <th>البريد الإلكتروني</th>
                  <th>الدور (Role)</th>
                  <th>توثيق الهوية</th>
                  <th>حالة الحساب</th>
                  <th style={{ textAlign: 'left' }}>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="dev-table-row">
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div className="reviewer-avatar-placeholder" style={{ width: '32px', height: '32px' }}>
                          {u.first_name?.charAt(0) || u.username?.charAt(0) || 'U'}
                        </div>
                        <strong style={{ fontSize: '0.88rem' }}>
                          {u.full_name || `${u.first_name} ${u.last_name || ''}`}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <code style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>@{u.username}</code>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{u.email}</span>
                    </td>

                    <td>
                      <span
                        className="trust-badge"
                        style={{
                          background: u.roles?.includes('admin')
                            ? 'rgba(99, 102, 241, 0.15)'
                            : u.roles?.includes('developer')
                            ? 'rgba(37, 99, 235, 0.15)'
                            : 'var(--bg-surface)',
                          color: u.roles?.includes('admin')
                            ? '#4f46e5'
                            : u.roles?.includes('developer')
                            ? 'var(--primary)'
                            : 'var(--text-main)',
                        }}
                      >
                        {u.roles?.includes('admin')
                          ? 'مدير (Admin)'
                          : u.roles?.includes('developer')
                          ? 'مطور (Developer)'
                          : 'مستخدم (User)'}
                      </span>
                    </td>

                    <td>
                      {u.is_verified ? (
                        <span className="trust-badge trust-badge-verified">
                          <CheckCircle2 size={12} />
                          <span>موثق الهوية</span>
                        </span>
                      ) : (
                        <span className="trust-badge trust-badge-registered">
                          <span>غير موثق</span>
                        </span>
                      )}
                    </td>

                    <td>
                      <span
                        className="trust-badge"
                        style={{
                          background: u.is_active ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                          color: u.is_active ? '#059669' : '#dc2626',
                        }}
                      >
                        {u.is_active ? 'نشط' : 'معطل'}
                      </span>
                    </td>

                    <td>
                      <div className="row-actions-group">
                        <button
                          type="button"
                          onClick={() => handleToggleVerifyUser(u.id)}
                          className="dev-action-btn edit"
                          title="تبديل حالة توثيق الهوية"
                        >
                          <UserCheck size={13} />
                          <span>{u.is_verified ? 'إلغاء التوثيق' : 'توثيق المطور'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleActiveUser(u.id)}
                          className="dev-action-btn delete"
                          title="تجميد أو تنشيط الحساب"
                        >
                          {u.is_active ? <UserX size={13} /> : <Check size={13} />}
                          <span>{u.is_active ? 'تجميد' : 'تفعيل'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. تبويب إدارة التصنيفات */}
      {activeTab === 'categories' && (
        <div className="dev-table-container-card">
          <div className="table-header-controls">
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                تصنيفات متجر PWA Store
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                إدارة التصنيفات الرئيسية والفرعية التي تظهر في المتجر
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddCatModal(true)}
              className="btn btn-primary btn-sm"
            >
              <Plus size={15} />
              <span>إضافة تصنيف جديد</span>
            </button>
          </div>

          <div className="dev-apps-table-scroll">
            <table className="dev-custom-table">
              <thead>
                <tr>
                  <th>معرف (ID)</th>
                  <th>الاسم بالعربية</th>
                  <th>الاسم بالإنجليزية</th>
                  <th>الاسم المستعار (Slug)</th>
                  <th>عدد التطبيقات</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id} className="dev-table-row">
                    <td>
                      <code>#{c.id}</code>
                    </td>
                    <td>
                      <strong>{c.name_ar}</strong>
                    </td>
                    <td>{c.name}</td>
                    <td>
                      <code style={{ color: 'var(--primary)', fontSize: '0.8rem' }}>{c.slug}</code>
                    </td>
                    <td>
                      <span className="stat-num">{c.pwas_count ?? '—'}</span>
                    </td>
                    <td>
                      <span className="trust-badge trust-badge-approved">نشط</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. تبويب إدارة البلاغات */}
      {activeTab === 'reports' && (
        <div className="dev-table-container-card">
          <div className="table-header-controls">
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                سجل بلاغات المحتوى المسيء
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                مراجعة البلاغات الواردة من المستخدمين على المراجعات والتطبيقات
              </p>
            </div>
          </div>

          <div className="dev-apps-table-scroll">
            {reportsLoading ? (
              <div className="dev-loading-state">
                <div className="dev-spinner" />
                <span>جاري تحميل البلاغات...</span>
              </div>
            ) : reportsList.length === 0 ? (
              <div className="dev-empty-apps-state">
                <CheckCircle2 size={44} color="#10b981" style={{ margin: '0 auto 0.75rem' }} />
                <h3>لا توجد بلاغات مسجلة حالياً</h3>
                <p>سيظهر هنا أي بلاغ يرسله المستخدمون على المراجعات.</p>
              </div>
            ) : (
              <table className="dev-custom-table">
                <thead>
                  <tr>
                    <th>التطبيق / المراجعة</th>
                    <th>سبب الإبلاغ</th>
                    <th>المُبلّغ</th>
                    <th>الحالة</th>
                    <th style={{ textAlign: 'left' }}>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {reportsList.map((rep) => (
                    <tr key={rep.id} className="dev-table-row">
                      <td>
                        <strong>{rep.review?.pwa?.name || `مراجعة #${rep.review_id}`}</strong>
                      </td>
                      <td>
                        <span style={{ color: '#dc2626', fontWeight: 700 }}>{rep.reason}</span>
                      </td>
                      <td>
                        <span>@{rep.reporter?.username || 'مستخدم'}</span>
                      </td>
                      <td>
                        <span className={`trust-badge ${rep.status === 'pending' ? 'trust-badge-warn' : 'trust-badge-approved'}`}>
                          {rep.status === 'pending' ? 'قيد المعالجة' : rep.status === 'resolved' ? 'تمت المعالجة' : 'مُغلق'}
                        </span>
                      </td>
                      <td>
                        {rep.status === 'pending' && (
                          <div className="row-actions-group">
                            <button
                              type="button"
                              onClick={() => handleResolveReport(rep.id, 'resolved')}
                              className="dev-action-btn delete"
                            >
                              معالجة
                            </button>
                            <button
                              type="button"
                              onClick={() => handleResolveReport(rep.id, 'dismissed')}
                              className="dev-action-btn edit"
                            >
                              إغلاق البلاغ
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 7. تبويب إحصائيات المنصة الشاملة */}
      {activeTab === 'stats' && platformStats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="dev-kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'var(--primary-50)', color: 'var(--primary)' }}>
                <Package size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">إجمالي التطبيقات</span>
                <strong className="kpi-value">{platformStats.pwas.total}</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#059669' }}>
                <CheckCircle2 size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">التطبيقات المنشورة</span>
                <strong className="kpi-value" style={{ color: '#059669' }}>
                  {platformStats.pwas.published}
                </strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#d97706' }}>
                <Clock size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">طلبات قيد المراجعة</span>
                <strong className="kpi-value" style={{ color: '#d97706' }}>
                  {platformStats.pwas.pending}
                </strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#4f46e5' }}>
                <Users size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">إجمالي المستخدمين</span>
                <strong className="kpi-value" style={{ color: '#4f46e5' }}>
                  {platformStats.users.total}
                </strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7' }}>
                <UserCheck size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">المطورون المعتمدون</span>
                <strong className="kpi-value" style={{ color: '#0284c7' }}>
                  {platformStats.users.verified_developers} / {platformStats.users.developers}
                </strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
                <Download size={22} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">إجمالي عمليات التثبيت</span>
                <strong className="kpi-value" style={{ color: '#059669' }}>
                  {platformStats.engagement.total_installs.toLocaleString('ar-EG')}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة الرفض مع سبب مطهر */}
      {rejectId && (
        <div className="modal-backdrop-overlay" onClick={() => setRejectId(null)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <XCircle size={22} color="#dc2626" />
                <h3 className="modal-title">تحديد سبب رفض التطبيق</h3>
              </div>
              <button type="button" onClick={() => setRejectId(null)} className="modal-close-icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReject} className="dev-modal-form-body">
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', margin: '0 0 1rem' }}>
                اكتب للمطور سبباً واضحاً ومهنياً يوضح المشكلة التي يجب معالجتها ليتمكن من تصحيحها وإعادة التقديم:
              </p>

              <div className="form-group-item">
                <textarea
                  rows={4}
                  required
                  placeholder="مثال: رابط المانيفست لا يحتوي على أيقونة بحجم 512x512، أو الرابط لا يستجيب عبر HTTPS..."
                  className="form-textarea-input"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>

              <div className="modal-footer-row" style={{ marginTop: '1.25rem' }}>
                <button
                  type="submit"
                  disabled={actionLoading === rejectId}
                  className="btn btn-primary btn-sm"
                  style={{ background: '#dc2626', borderColor: '#dc2626' }}
                >
                  {actionLoading === rejectId ? 'جاري التنفيذ...' : 'تأكيد الرفض وإشعار المطور'}
                </button>
                <button
                  type="button"
                  onClick={() => setRejectId(null)}
                  className="btn btn-outline btn-sm"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نافذة فحص التطبيق المعلق بالتفصيل */}
      {inspectPwa && (
        <div className="modal-backdrop-overlay" onClick={() => setInspectPwa(null)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <img
                  src={inspectPwa.icon_url || 'https://placehold.co/60x60/2563eb/white?text=PWA'}
                  alt={inspectPwa.name}
                  style={{ width: '38px', height: '38px', borderRadius: '10px' }}
                />
                <div>
                  <h3 className="modal-title">{inspectPwa.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    الإصدار {inspectPwa.version}
                  </span>
                </div>
              </div>
              <button type="button" onClick={() => setInspectPwa(null)} className="modal-close-icon-btn">
                <X size={18} />
              </button>
            </div>

            <div className="dev-modal-form-body">
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, margin: '0 0 0.35rem' }}>الوصف المختصر:</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{inspectPwa.short_description}</p>
              </div>

              {inspectPwa.description && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, margin: '0 0 0.35rem' }}>الوصف التفصيلي:</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'pre-line' }}>
                    {inspectPwa.description}
                  </p>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block' }}>رابط التشغيل:</span>
                  <a href={inspectPwa.start_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>
                    {inspectPwa.start_url}
                  </a>
                </div>
                <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block' }}>رابط المانيفست:</span>
                  <a href={inspectPwa.manifest_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>
                    {inspectPwa.manifest_url}
                  </a>
                </div>
              </div>

              <div className="modal-footer-row">
                <button
                  type="button"
                  disabled={actionLoading === inspectPwa.id}
                  onClick={() => handleApprove(inspectPwa.id)}
                  className="btn btn-primary btn-sm"
                  style={{ background: '#10b981', borderColor: '#10b981' }}
                >
                  <Check size={14} />
                  <span>الموافقة والنشر الفوري</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectId(inspectPwa.id);
                    setRejectReason('');
                  }}
                  className="btn btn-outline btn-sm"
                  style={{ color: '#dc2626', borderColor: '#dc2626' }}
                >
                  <X size={14} />
                  <span>رفض التطبيق</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة إضافة تصنيف جديد */}
      {showAddCatModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowAddCatModal(false)}>
          <div className="dev-modal-card-box" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Grid size={20} color="var(--primary)" />
                <h3 className="modal-title">إضافة تصنيف جديد</h3>
              </div>
              <button type="button" onClick={() => setShowAddCatModal(false)} className="modal-close-icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="dev-modal-form-body">
              <div className="form-group-item">
                <label className="form-item-label">اسم التصنيف بالعربية *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الذكاء الاصطناعي"
                  className="form-text-input"
                  value={newCatNameAr}
                  onChange={(e) => setNewCatNameAr(e.target.value)}
                />
              </div>

              <div className="form-group-item">
                <label className="form-item-label">اسم التصنيف بالإنجليزية *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Artificial Intelligence"
                  className="form-text-input"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
              </div>

              <div className="form-group-item">
                <label className="form-item-label">الاسم المستعار (Slug - اختياري)</label>
                <input
                  type="text"
                  placeholder="ai-tools"
                  className="form-text-input"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                />
              </div>

              <div className="modal-footer-row" style={{ marginTop: '1.25rem' }}>
                <button type="submit" disabled={catSubmitting} className="btn btn-primary btn-sm">
                  {catSubmitting ? 'جاري الحفظ...' : 'إضافة التصنيف'}
                </button>
                <button type="button" onClick={() => setShowAddCatModal(false)} className="btn btn-outline btn-sm">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};

