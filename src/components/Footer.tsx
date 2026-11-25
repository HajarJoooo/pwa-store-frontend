import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  Code2,
  FileText,
  Mail,
  ExternalLink,
  Heart,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const [modalType, setModalType] = useState<'privacy' | 'terms' | 'contact' | null>(null);

  return (
    <footer className="store-footer-root">
      <div className="store-footer-container">
        {/* الصف العلوي: 4 أعمدة رئيسية */}
        <div className="store-footer-grid">
          {/* العمود 1: نبذة عن المنصة والشعار */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-header">
              <img
                src="/logo-icon.png"
                alt="PWA Store Logo"
                className="footer-brand-logo"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span className="footer-brand-title">PWA Store</span>
            </Link>

            <p className="footer-brand-bio">
              المنصة العربية الرائدة لاكتشاف وتجربة وتثبيت تطبيقات الويب التقدمية (PWA) بأحدث المعايير التقنية، وبأعلى سرعة وأقل استهلاك لذاكرة الهاتف.
            </p>

            <div className="footer-badge-pill">
              <span className="footer-live-dot"></span>
              <span>المنصة متصلة وجاهزة للعمل أوفلاين</span>
            </div>
          </div>

          {/* العمود 2: استكشف المتجر */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">استكشف المتجر</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/">الرئيسية</Link>
              </li>
              <li>
                <Link to="/categories">جميع التصنيفات</Link>
              </li>
              <li>
                <Link to="/?sort=popular">الأكثر شعبية</Link>
              </li>
              <li>
                <Link to="/?sort=newest">أحدث التطبيقات</Link>
              </li>
              <li>
                <Link to="/favorites">تطبيقاتي المفضلة</Link>
              </li>
            </ul>
          </div>

          {/* العمود 3: للمطورين والشركاء */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">للمطورين والشركاء</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/developer/dashboard">لوحة تحكم المطورين</Link>
              </li>
              <li>
                <Link to="/developer/dashboard">تقديم تطبيق للمراجعة</Link>
              </li>
              <li>
                <a
                  href="https://web.dev/progressive-web-apps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <span>دليل معايير PWA</span>
                  <ExternalLink size={12} />
                </a>
              </li>
              <li>
                <Link to="/moderator">بوابة المشرفين</Link>
              </li>
              <li>
                <Link to="/profile">حسابي وإعداداتي</Link>
              </li>
            </ul>
          </div>

          {/* العمود 4: السياسات والدعم */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">السياسات والدعم</h4>
            <ul className="footer-links-list">
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('privacy')}
                  className="footer-text-btn"
                >
                  سياسة الخصوصية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('terms')}
                  className="footer-text-btn"
                >
                  شروط الاستخدام
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('contact')}
                  className="footer-text-btn"
                >
                  تواصل معنا
                </button>
              </li>
              <li>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                  إصدار المنصة: 1.0.0
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* الشريط السفلي: حقوق الملكية */}
        <div className="store-footer-bottom">
          <p>© {new Date().getFullYear()} متجر تطبيقات الويب التقدمية PWA Store. جميع الحقوق محفوظة.</p>
          <div className="footer-sub-note">
            <span>صُمم بمعايير وتجربة مستخدم عالمية للمسابقات التقنية</span>
          </div>
        </div>
      </div>

      {/* المودال التفاعلي للسياسات والدعم */}
      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                {modalType === 'privacy' && 'سياسة الخصوصية والأمان'}
                {modalType === 'terms' && 'شروط وأحكام الاستخدام'}
                {modalType === 'contact' && 'تواصل مع فريق PWA Store'}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="modal-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ fontSize: '0.9rem', lineHeight: '1.7', color: 'var(--text-muted)' }}>
              {modalType === 'privacy' && (
                <div>
                  <p style={{ marginBottom: '0.75rem' }}>
                    نحن في <strong>PWA Store</strong> نولي خصوصية بياناتك اهتماماً فائقاً:
                  </p>
                  <ul style={{ paddingRight: '1.25rem', marginBottom: '0.75rem' }}>
                    <li>لا نقوم بتتبع موقعك الجغرافي أو الوصول إلى ملفاتك الخاصة.</li>
                    <li>تخزين البيانات يتم محلياً في متصفحك عبر التخزين الآمن Cache & LocalStorage.</li>
                    <li>جميع الاتصالات مشفرة ببروتوكول HTTPS الصارم لضمان أمان التجربة.</li>
                  </ul>
                </div>
              )}

              {modalType === 'terms' && (
                <div>
                  <p style={{ marginBottom: '0.75rem' }}>
                    باستخدامك لمنصة <strong>PWA Store</strong> فإنك توافق على البنود التالية:
                  </p>
                  <ul style={{ paddingRight: '1.25rem', marginBottom: '0.75rem' }}>
                    <li>جميع التطبيقات المعروضة تخضع للمراجعة للتأكد من أمانها وخلوها من البرمجيات الضارة.</li>
                    <li>يحتفظ مطورو التطبيقات بحقوق الملكية الفكرية لتطبيقاتهم وشعاراتهم.</li>
                    <li>المنصة توفر بيئة تثبيت حرة ومفتوحة لتطبيقات الويب التقدمية.</li>
                  </ul>
                </div>
              )}

              {modalType === 'contact' && (
                <div>
                  <p style={{ marginBottom: '1rem' }}>
                    يسعدنا تواصلك معنا لتقديم الاقتراحات أو الإبلاغ عن مشكلة:
                  </p>
                  <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      <Mail size={16} color="var(--primary)" />
                      <span>البريد الإلكتروني:</span>
                    </div>
                    <a href="mailto:support@pwastore.com" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                      support@pwastore.com
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="btn btn-primary btn-sm"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
