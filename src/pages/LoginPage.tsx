import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { LogIn, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (id: string, pass: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await apiClient.post('/auth/login', {
        login: id.trim(),
        password: pass,
      });

      if (res.data.success && res.data.data?.token) {
        login(res.data.data.token, res.data.data.user);
        navigate('/');
      } else {
        setError(res.data.message || 'فشل تسجيل الدخول، يرجى التأكد من البيانات');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.response?.data?.errors) {
        const firstError = Object.values(err.response.data.errors)[0] as string[];
        setError(firstError[0] || 'بيانات الدخول غير صحيحة');
      } else {
        setError(err.response?.data?.message || 'تعذر تسجيل الدخول، يرجى التحقق من اسم المستخدم وكلمة المرور');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLogin(loginIdentifier, password);
  };

  const handleQuickDemo = (type: 'dev' | 'user') => {
    if (type === 'dev') {
      setLoginIdentifier('ahmed_dev');
      setPassword('password123');
      handleLogin('ahmed_dev', 'password123');
    } else {
      setLoginIdentifier('sara_user');
      setPassword('password123');
      handleLogin('sara_user', 'password123');
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-card-box">
        {/* رأس الصفحة مع الشعار الرسمي */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img
            src="/logo-icon.png"
            alt="PWA Store"
            style={{ width: '60px', height: '60px', objectFit: 'contain', margin: '0 auto 1rem' }}
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.35rem 0' }}>
            تسجيل الدخول
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            أهلاً بك في متجر تطبيقات الويب التقدمية
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger-text)',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.88rem',
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="form-group">
            <label className="form-label">البريد الإلكتروني أو اسم المستخدم</label>
            <input
              type="text"
              required
              placeholder="example@domain.com أو ahmed_dev"
              className="form-input"
              value={loginIdentifier}
              onChange={(e) => setLoginIdentifier(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">كلمة المرور</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '0.85rem',
              fontSize: '0.95rem',
              marginTop: '0.5rem',
            }}
          >
            {loading ? 'جاري التحقق والدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        {/* أزرار التجربة السريعة للتحكيم */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 600 }}>
            ⚡ تجربة سريعة للتحكيم والاختبار بنقرة واحدة:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <button
              type="button"
              onClick={() => handleQuickDemo('dev')}
              disabled={loading}
              className="btn btn-outline btn-sm"
              style={{ fontWeight: 700 }}
            >
              دخول كـ مطور 👨‍💻
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('user')}
              disabled={loading}
              className="btn btn-outline btn-sm"
              style={{ fontWeight: 700 }}
            >
              دخول كـ مستخدم 👤
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          ليس لديك حساب؟{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            أنشئ حساباً جديداً
          </Link>
        </div>
      </div>
    </div>
  );
};
