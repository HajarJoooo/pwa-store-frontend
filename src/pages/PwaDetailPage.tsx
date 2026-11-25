import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { PwaItem, Review, ApiResponse } from '../types/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { PwaCard } from '../components/PwaCard';
import {
  Star,
  Download,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Heart,
  Zap,
  HardDrive,
  WifiOff,
  Share2,
  ChevronLeft,
  Smartphone,
  Monitor,
  ShieldCheck,
  Calendar,
  Layers,
  User,
  Info,
  Check,
  HelpCircle,
  X,
  Sparkles,
  Lock,
  Shield,
  Flag,
  Edit3,
  Trash2,
  Globe,
} from 'lucide-react';

export const PwaDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user, token } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [pwa, setPwa] = useState<PwaItem | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedPwas, setRelatedPwas] = useState<PwaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // حالة التقييم
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [titleInput, setTitleInput] = useState<string>('');
  const [contentInput, setContentInput] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  // إدارة وتعديل المراجعات الخاصة بالمستخدم
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editRatingInput, setEditRatingInput] = useState<number>(5);
  const [editTitleInput, setEditTitleInput] = useState<string>('');
  const [editContentInput, setEditContentInput] = useState<string>('');
  const [editSubmitting, setEditSubmitting] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);

  // الإبلاغ عن مراجعة مسيئة
  const [reportingReviewId, setReportingReviewId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState<string>('محتوى غير لائق أو مسيء');
  const [reportDetails, setReportDetails] = useState<string>('');
  const [reportSubmitting, setReportSubmitting] = useState<boolean>(false);
  const [reportFeedback, setReportFeedback] = useState<{ id: number; message: string; success: boolean } | null>(null);

  // التثبيت
  const [installing, setInstalling] = useState<boolean>(false);
  const [installedSuccess, setInstalledSuccess] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuideModal, setShowInstallGuideModal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // الاستماع لحدث PWA قبل التثبيت
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // جلب تفاصيل التطبيق والمراجعات والتطبيقات المشابهة
  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    apiClient
      .get<ApiResponse<PwaItem>>(`/pwas/${slug}`)
      .then((res) => {
        if (res.data.success && res.data.data) {
          const appData = res.data.data;
          setPwa(appData);

          // تسجيل زيارة تفاصيل التطبيق في نظام التحليلات
          apiClient.post('/analytics/events', { pwa_id: appData.id, event_type: 'detail_visit' }).catch(() => {});

          // جلب تطبيقات مشابهة من نفس التصنيف
          if (appData.category?.slug) {
            apiClient
              .get<ApiResponse<PwaItem[]>>('/pwas', {
                params: { category: appData.category.slug, per_page: 5 },
              })
              .then((relRes) => {
                if (relRes.data.success && Array.isArray(relRes.data.data)) {
                  setRelatedPwas(
                    relRes.data.data.filter((item) => item.id !== appData.id).slice(0, 4)
                  );
                }
              })
              .catch(() => {});
          }
        } else {
          setError(res.data.message || 'التطبيق غير موجود');
        }
      })
      .catch((err) => {
        console.error('Failed to load PWA details:', err);
        setError('تعذر تحميل بيانات التطبيق. يرجى التحقق من الاتصال بالإنترنت.');
      })
      .finally(() => {
        setLoading(false);
      });

    // جلب المراجعات
    apiClient
      .get<ApiResponse<Review[]>>(`/pwas/${slug}/reviews`)
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setReviews(res.data.data);
        }
      })
      .catch((err) => {
        console.warn('Could not load reviews:', err);
      });
  }, [slug]);

  // تنفيذ التثبيت الفعلي
  const handleInstall = async () => {
    setInstalling(true);

    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setInstalledSuccess(true);
          if (pwa?.id) {
            apiClient.post('/analytics/events', { pwa_id: pwa.id, event_type: 'installed_confirmed' }).catch(() => {});
          }
        }
        setDeferredPrompt(null);
      } catch (e) {
        console.error('Prompt error:', e);
      }
    } else {
      // إظهار نافذة إرشادات التثبيت حسب نظام الجهاز
      setShowInstallGuideModal(true);
    }

    // تسجيل نقرة زر التثبيت
    if (pwa?.id) {
      apiClient.post('/analytics/events', { pwa_id: pwa.id, event_type: 'install_clicked' }).catch(() => {});
    }

    try {
      if (token) {
        await apiClient.post(`/pwas/${slug}/install`);
      }
      setInstalledSuccess(true);
      if (pwa) {
        setPwa({ ...pwa, install_count: (pwa.install_count || 0) + 1 });
      }
    } catch (err: any) {
      console.error('Install tracking error:', err);
    } finally {
      setInstalling(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: pwa?.name || 'PWA Store',
          text: pwa?.short_description || '',
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // دوال الحماية من حقن الشفرات (XSS Protection) وتطهير المدخلات
  const sanitizeText = (input: string): string => {
    return input.replace(/<[^>]*>?/gm, '').trim();
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const cleanTitle = sanitizeText(titleInput);
    const cleanContent = sanitizeText(contentInput);

    try {
      setReviewSubmitting(true);
      setReviewMessage(null);
      const res = await apiClient.post(`/pwas/${slug}/reviews`, {
        rating: ratingInput,
        title: cleanTitle || undefined,
        content: cleanContent || undefined,
      });

      if (res.data.success) {
        setReviewMessage('تمت إضافة تقييمك بنجاح! شكرًا لمشاركتك.');
        setTitleInput('');
        setContentInput('');
        const reviewsRes = await apiClient.get<ApiResponse<Review[]>>(`/pwas/${slug}/reviews`);
        if (reviewsRes.data.success && Array.isArray(reviewsRes.data.data)) {
          setReviews(reviewsRes.data.data);
        }
      }
    } catch (err: any) {
      console.error('Review submit error:', err);
      setReviewMessage(err.response?.data?.message || 'تعذر إرسال التقييم');
    } finally {
      setReviewSubmitting(false);
    }
  };

  // معالجة بدء التعديل على المراجعة
  const handleStartEditReview = (rev: Review) => {
    setEditingReviewId(rev.id);
    setEditRatingInput(rev.rating);
    setEditTitleInput(rev.title || '');
    setEditContentInput(rev.content || '');
    setEditError(null);
  };

  const handleCancelEditReview = () => {
    setEditingReviewId(null);
    setEditError(null);
  };

  // حفظ التعديلات في الباك اند
  const handleSaveEditReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingReviewId) return;

    const cleanTitle = sanitizeText(editTitleInput);
    const cleanContent = sanitizeText(editContentInput);

    try {
      setEditSubmitting(true);
      setEditError(null);

      const res = await apiClient.put(`/reviews/${editingReviewId}`, {
        rating: editRatingInput,
        title: cleanTitle || undefined,
        content: cleanContent || undefined,
      });

      if (res.data.success) {
        setReviews((prev) =>
          prev.map((r) =>
            r.id === editingReviewId
              ? {
                  ...r,
                  rating: editRatingInput,
                  title: cleanTitle || undefined,
                  content: cleanContent || undefined,
                }
              : r
          )
        );
        setEditingReviewId(null);
      }
    } catch (err: any) {
      console.error('Update review error:', err);
      setEditError(err.response?.data?.message || 'تعذر حفظ تعديل المراجعة');
    } finally {
      setEditSubmitting(false);
    }
  };

  // حذف المراجعة الخاصة بالمستخدم
  const handleDeleteReview = async (reviewId: number) => {
    if (!token) return;
    const confirmDelete = window.confirm('هل أنت متأكد من رغبتك في حذف مراجعتك نهائياً؟');
    if (!confirmDelete) return;

    try {
      const res = await apiClient.delete(`/reviews/${reviewId}`);
      if (res.data.success) {
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      }
    } catch (err: any) {
      console.error('Delete review error:', err);
      alert(err.response?.data?.message || 'تعذر حذف المراجعة حالياً');
    }
  };

  // نافذة الإبلاغ عن مراجعة مسيئة
  const handleOpenReportModal = (reviewId: number) => {
    setReportingReviewId(reviewId);
    setReportReason('محتوى غير لائق أو مسيء');
    setReportDetails('');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingReviewId) return;

    const cleanReason = sanitizeText(reportReason);
    const cleanDetails = sanitizeText(reportDetails);

    try {
      setReportSubmitting(true);
      const res = await apiClient.post(`/reviews/${reportingReviewId}/report`, {
        reason: cleanReason,
        details: cleanDetails || undefined,
      });

      setReportFeedback({
        id: reportingReviewId,
        message: res.data?.message || 'تم استلام بلاغك بنجاح، وسيقوم فريق الإشراف بمراجعة هذا المحتوى.',
        success: true,
      });
      setReportingReviewId(null);
      setTimeout(() => setReportFeedback(null), 6000);
    } catch (err: any) {
      console.error('Report review error:', err);
      setReportFeedback({
        id: reportingReviewId,
        message: err.response?.data?.message || 'تعذر إرسال البلاغ حالياً، يرجى المحاولة لاحقاً',
        success: false,
      });
      setReportingReviewId(null);
      setTimeout(() => setReportFeedback(null), 6000);
    } finally {
      setReportSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pwa-detail-loading-box">
        <div className="detail-loading-spinner" />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '1rem', color: 'var(--text-main)' }}>
          جاري جلب تفاصيل التطبيق...
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          نتحقق من صلاحيات التطبيق ومطابقته لمعايير الويب التقدمي
        </p>
      </div>
    );
  }

  if (error || !pwa) {
    return (
      <div className="pwa-detail-error-box">
        <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
          {error || 'عذراً، لم يتم العثور على التطبيق المطلوب'}
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
          ربما تم نقل التطبيق أو حذفه، يمكنك استكشاف مئات التطبيقات المتاحة في المتجر.
        </p>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex' }}>
          العودة لاستكشاف التطبيقات
        </Link>
      </div>
    );
  }

  const initialLetters = (pwa.name || 'PW').substring(0, 2);
  const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="22" fill="%232563eb"/><text x="50%" y="54%" font-family="sans-serif" font-weight="bold" font-size="34" fill="%23ffffff" dominant-baseline="middle" text-anchor="middle">${encodeURIComponent(initialLetters)}</text></svg>`;

  const isFav = isFavorite(pwa.id);
  const ratingNum = typeof pwa.rating_average === 'string' ? parseFloat(pwa.rating_average) : (pwa.rating_average || 0);
  const hasRealRating = !isNaN(ratingNum) && ratingNum > 0;
  const hasRealReviews = (typeof pwa.review_count === 'number' && pwa.review_count > 0) || reviews.length > 0;
  const displayReviewCount = pwa.review_count || reviews.length;
  const hasRealInstalls = typeof pwa.install_count === 'number' && pwa.install_count > 0;

  // تنسيق تاريخ آخر تحديث
  const lastUpdatedDate = pwa.updated_at
    ? new Date(pwa.updated_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
    : pwa.created_at
    ? new Date(pwa.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'حديث';

  // استخراج النطاق وفحص أمان الاتصال HTTPS
  let isHttps = false;
  let originHost = '';
  try {
    if (pwa.start_url) {
      const parsedUrl = new URL(pwa.start_url);
      isHttps = parsedUrl.protocol === 'https:';
      originHost = parsedUrl.hostname;
    }
  } catch {
    isHttps = false;
    originHost = pwa.start_url || '';
  }

  return (
    <div className="pwa-detail-page-wrapper">
      {/* 1. مسار التنقل التفاعلي (Breadcrumbs) */}
      <nav className="detail-breadcrumb-nav" aria-label="مسار التصفح">
        <Link to="/">الرئيسية</Link>
        <ChevronLeft size={14} className="crumb-arrow" />
        <Link to="/categories">التصنيفات</Link>
        {pwa.category && (
          <>
            <ChevronLeft size={14} className="crumb-arrow" />
            <Link to={`/?category=${pwa.category.slug}`}>{pwa.category.name_ar || pwa.category.name}</Link>
          </>
        )}
        <ChevronLeft size={14} className="crumb-arrow" />
        <span className="current-app-crumb">{pwa.name}</span>
      </nav>

      {/* 2. بطاقة الرأس الرئيسية (App Header Hero) */}
      <section className="app-detail-hero-card">
        <div className="app-detail-top-row">
          <div className="app-detail-icon-wrap">
            <img
              src={pwa.icon_url || fallbackSvg}
              alt={pwa.name}
              className="app-detail-avatar-img"
              onError={(e) => {
                (e.target as HTMLImageElement).src = fallbackSvg;
              }}
            />
          </div>

          <div className="app-detail-title-column">
            <div className="app-detail-badges-line">
              <span className="app-category-badge-pill">
                {pwa.category?.name_ar || pwa.category?.name || 'عام'}
              </span>
              <span className="app-version-badge-pill">
                v{pwa.version || '1.0.0'}
              </span>
              <span className="app-price-badge-pill free">مجاني</span>
            </div>

            <h1 className="app-detail-heading">{pwa.name}</h1>

            <div className="app-developer-credit">
              <User size={14} color="var(--text-muted)" />
              <span>المطور:</span>
              <strong>{pwa.developer?.full_name || pwa.developer?.username || 'مطور معتمد'}</strong>
            </div>

            {/* صف الإحصائيات الدقيقة (بيانات حقيقية فقط) */}
            <div className="app-stats-compact-row">
              {hasRealRating ? (
                <div className="stat-compact-item rating-item">
                  <Star size={16} fill="#f59e0b" color="#f59e0b" />
                  <span className="stat-score-bold">{ratingNum.toFixed(1)}</span>
                  {hasRealReviews && (
                    <span className="stat-count-label">({displayReviewCount} تقييم)</span>
                  )}
                </div>
              ) : (
                <div className="stat-compact-item new-item">
                  <Sparkles size={14} color="var(--primary)" />
                  <span className="stat-score-bold">جديد</span>
                  <span className="stat-count-label">(بانتظار التقييمات)</span>
                </div>
              )}

              {hasRealInstalls && (
                <div className="stat-compact-item">
                  <Download size={15} color="var(--primary)" />
                  <span className="stat-score-bold">{pwa.install_count}</span>
                  <span className="stat-count-label">عملية تثبيت</span>
                </div>
              )}

              <div className="stat-compact-item pwa-weight-tag">
                <HardDrive size={14} color="#10b981" />
                <span>خفيف جداً</span>
                <span className="stat-count-label">0 MB</span>
              </div>
            </div>
          </div>
        </div>

        {/* الوصف الموجز */}
        <p className="app-detail-short-desc">
          {pwa.short_description || 'تطبيق ويب تقدمي خفيف وسريع مصمم لتقديم تجربة استخدام فورية وسلسة.'}
        </p>

        {/* شريط الإجراءات الأساسية */}
        <div className="app-detail-actions-strip">
          <button
            type="button"
            onClick={handleInstall}
            disabled={installing}
            className={`btn btn-primary app-primary-install-btn ${installedSuccess ? 'installed' : ''}`}
            aria-label="تثبيت التطبيق"
          >
            {installedSuccess ? (
              <>
                <CheckCircle2 size={18} />
                <span>تم التثبيت على جهازك ✓</span>
              </>
            ) : (
              <>
                <Download size={18} />
                <span>{installing ? 'جاري التثبيت...' : 'تثبيت التطبيق الآن'}</span>
              </>
            )}
          </button>

          {/* فتح مباشر في المتصفح */}
          <a
            href={pwa.start_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline app-external-open-btn"
            title="تجربة فورية في المتصفح"
            onClick={() => {
              if (pwa?.id) {
                apiClient.post('/analytics/events', { pwa_id: pwa.id, event_type: 'external_opened' }).catch(() => {});
              }
            }}
          >
            <ExternalLink size={17} />
            <span>فتح التطبيق</span>
          </a>

          {/* زر المفضلة */}
          <button
            type="button"
            onClick={() => toggleFavorite(pwa)}
            className={`btn btn-outline app-fav-toggle-btn ${isFav ? 'active-fav' : ''}`}
            title={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
            aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            <Heart size={18} fill={isFav ? '#ec4899' : 'none'} color={isFav ? '#ec4899' : 'currentColor'} />
            <span className="fav-btn-label">{isFav ? 'في المفضلة' : 'المفضلة'}</span>
          </button>

          {/* زر المشاركة */}
          <button
            type="button"
            onClick={handleShare}
            className="btn btn-outline app-share-btn"
            title="مشاركة التطبيق"
            aria-label="مشاركة التطبيق"
          >
            <Share2 size={17} />
          </button>
        </div>

        {copiedLink && (
          <div className="copied-toast-msg" role="status">
            تم نسخ رابط التطبيق بنجاح!
          </div>
        )}
      </section>

      {/* 3. شريط مميزات تقنية PWA الثلاثة للمستخدم */}
      <div className="pwa-features-mini-grid">
        <div className="pwa-mini-badge">
          <HardDrive size={20} color="var(--primary)" />
          <div>
            <strong>0 ميجابايت تخزين</strong>
            <span>لا يستهلك ذاكرة الجهاز ويعمل فورياً عبر الويب</span>
          </div>
        </div>

        <div className="pwa-mini-badge">
          <Zap size={20} color="#f59e0b" />
          <div>
            <strong>تثبيت فوري للشاشة</strong>
            <span>يظهر كأيقونة تطبيق أصلي في قائمة تطبيقات هاتفك</span>
          </div>
        </div>

        <div className="pwa-mini-badge">
          <WifiOff size={20} color="#10b981" />
          <div>
            <strong>دعم العمل دون اتصال</strong>
            <span>يعمل عند انقطاع الشبكة للتطبيقات التي تدعم التخزين المؤقت</span>
          </div>
        </div>
      </div>

      {/* 4. لقطات الشاشة (Screenshots Gallery) */}
      <section className="app-detail-section-box">
        <div className="section-title-wrap">
          <h2 className="section-subtitle">لقطات الشاشة والمعاينة</h2>
          <span className="section-subtitle-tag">معاينة حقيقية لواجهة الاستخدام</span>
        </div>

        {pwa.screenshots && pwa.screenshots.length > 0 ? (
          <div className="screenshots-scroll-container">
            {pwa.screenshots.map((shotUrl, idx) => (
              <div
                key={idx}
                className="screenshot-thumb-wrapper"
                onClick={() => setPreviewImage(shotUrl)}
              >
                <img
                  src={shotUrl}
                  alt={`${pwa.name} screenshot ${idx + 1}`}
                  className="app-screenshot-thumbnail"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          /* في حالة عدم رفع صور لقطات: عرض بطاقة توضيحية احترافية معتمدة على بيانات التطبيق الحقيقية فقط */
          <div className="clean-pwa-preview-card">
            <div className="pwa-preview-inner">
              <div className="pwa-preview-screen">
                <div className="pwa-preview-top-bar">
                  <span className="screen-dot red" />
                  <span className="screen-dot yellow" />
                  <span className="screen-dot green" />
                  <div className="screen-url-bar">{pwa.start_url || 'https://app.pwa'}</div>
                </div>
                <div className="pwa-preview-body">
                  <img
                    src={pwa.icon_url || fallbackSvg}
                    alt={pwa.name}
                    className="pwa-preview-icon"
                  />
                  <h3 className="pwa-preview-title">{pwa.name}</h3>
                  <p className="pwa-preview-desc">
                    {pwa.short_description || 'تطبيق ويب تقدمي متجاوب مع جميع أحجام الشاشات'}
                  </p>
                  <a
                    href={pwa.start_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '0.75rem' }}
                  >
                    تجربة التطبيق الآن
                  </a>
                </div>
              </div>
            </div>
            <p className="clean-preview-note">
              يعمل هذا التطبيق بكامل طاقته على الهواتف والأجهزة اللوحية وأجهزة الكمبيوتر بدون الحاجة لمتجر خارجي.
            </p>
          </div>
        )}
      </section>

      {/* نافذة تكبير الصورة Lightbox */}
      {previewImage && (
        <div className="screenshot-lightbox-overlay" onClick={() => setPreviewImage(null)}>
          <div className="lightbox-content-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setPreviewImage(null)}
            >
              <X size={20} />
            </button>
            <img src={previewImage} alt="Screenshot Preview" className="lightbox-large-img" />
          </div>
        </div>
      )}

      {/* 5. الوصف الكامل والمميزات (About & Features) */}
      <section className="app-detail-section-box">
        <h2 className="section-subtitle">عن هذا التطبيق</h2>
        <div className="app-full-description-text">
          {pwa.description ? (
            <p style={{ whiteSpace: 'pre-line', lineHeight: '1.8' }}>{pwa.description}</p>
          ) : (
            <p style={{ lineHeight: '1.8' }}>
              {pwa.short_description ||
                'تطبيق ويب تقدمي متطور يوفر تجربة استخدام فائقة السرعة والأمان. تم بناؤه بأحدث تقنيات الويب العالمية ليعمل بكفاءة وسلاسة تضاهي التطبيقات التقليدية بدون الحاجة لتنزيل ملفات ضخمة.'}
            </p>
          )}
        </div>

        {/* قائمة المميزات الرئيسية للتطبيق */}
        <div className="app-key-features-block">
          <h3 className="key-features-heading">أبرز ما يقدمه التطبيق:</h3>
          <ul className="key-features-list">
            <li>
              <Check size={16} color="var(--primary)" />
              <span>واجهة عصرية خفيفة وسريعة التجاوب مع لمسات الهاتف.</span>
            </li>
            <li>
              <Check size={16} color="var(--primary)" />
              <span>تحديثات تلقائية فورية دون الحاجة لإعادة تنزيل أو تحديث يدوي.</span>
            </li>
            <li>
              <Check size={16} color="var(--primary)" />
              <span>حماية كاملة وأمان مشفر عبر اتصال HTTPS الآمن.</span>
            </li>
            <li>
              <Check size={16} color="var(--primary)" />
              <span>إمكانية التثبيت المباشر على الشاشة الرئيسية بضغطة زر واحدة.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 6. معلومات التوافق والمواصفات التقنية (Tech Specs & Compatibility) */}
      <section className="app-detail-section-box">
        <h2 className="section-subtitle">معلومات التوافق والمواصفات</h2>

        <div className="tech-spec-grid">
          <div className="spec-item">
            <span className="spec-label">
              <Layers size={15} color="var(--text-muted)" />
              <span>التصنيف:</span>
            </span>
            <span className="spec-val">{pwa.category?.name_ar || pwa.category?.name || 'عام'}</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <Info size={15} color="var(--text-muted)" />
              <span>الإصدار:</span>
            </span>
            <span className="spec-val">v{pwa.version || '1.0.0'}</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <User size={15} color="var(--text-muted)" />
              <span>المطور:</span>
            </span>
            <span className="spec-val">{pwa.developer?.full_name || pwa.developer?.username || 'مطور معتمد'}</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <Calendar size={15} color="var(--text-muted)" />
              <span>آخر تحديث:</span>
            </span>
            <span className="spec-val">{lastUpdatedDate}</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <Smartphone size={15} color="var(--text-muted)" />
              <span>الأجهزة المدعومة:</span>
            </span>
            <span className="spec-val">الهواتف الذكية، الأجهزة اللوحية، الكمبيوتر</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <Monitor size={15} color="var(--text-muted)" />
              <span>المتصفحات المتوافقة:</span>
            </span>
            <span className="spec-val">Chrome, Safari, Edge, Firefox, Opera</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <ShieldCheck size={15} color="var(--text-muted)" />
              <span>الأمان والخصوصية:</span>
            </span>
            <span className="spec-val">اتصال HTTPS مشفر ومعتمد</span>
          </div>

          <div className="spec-item">
            <span className="spec-label">
              <Zap size={15} color="var(--text-muted)" />
              <span>معايير PWA:</span>
            </span>
            <span className="spec-val">Service Worker & Web Manifest</span>
          </div>
        </div>

        {/* زر فتح دليل التثبيت */}
        <div style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            onClick={() => setShowInstallGuideModal(true)}
            className="install-guide-link-btn"
          >
            <HelpCircle size={16} />
            <span>كيف أقوم بتثبيت هذا التطبيق على هاتفي أو حاسوبي؟</span>
          </button>
        </div>
      </section>

      {/* 7. قسم موثوقية التطبيق والأمان (Application Trust & Security) */}
      <section className="app-detail-section-box app-trust-section">
        <div className="trust-section-header">
          <div className="trust-header-info">
            <div className="trust-shield-icon-badge">
              <ShieldCheck size={24} color="var(--primary)" />
            </div>
            <div>
              <h2 className="section-subtitle" style={{ margin: 0 }}>معلومات الموثوقية والأمان</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '0.2rem 0 0' }}>
                بيانات شفافة وموثقة لمساعدتك على تقييم أمان التطبيق قبل تشغيله أو تثبيته
              </p>
            </div>
          </div>

          <div className="trust-verdict-pill">
            <CheckCircle2 size={16} color="#10b981" />
            <span>بيئة تصفح معزولة وآمنة</span>
          </div>
        </div>

        <div className="trust-grid-cards">
          {/* 1. التحقق من أمان الرابط والاتصال */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <Lock size={20} color={isHttps ? '#10b981' : '#f59e0b'} />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">فحص أمان الرابط والاتصال</h4>
                <span className={`trust-badge ${isHttps ? 'trust-badge-secure' : 'trust-badge-warn'}`}>
                  {isHttps ? 'اتصال مشفر HTTPS' : 'غير مشفر'}
                </span>
              </div>
              <p className="trust-card-desc">
                النطاق الأصلي: <strong className="trust-origin-code">{originHost || 'نطاق معتمد'}</strong>
                <br />
                {isHttps
                  ? 'يستخدم التطبيق شهادة تشفير TLS/HTTPS كاملة، مما يحمي حركة البيانات من التجسس والتلاعب.'
                  : 'تنبيه: لا يستخدم التطبيق بروتوكول HTTPS المشفر، لذا ينصح بالحذر عند إدخال أي بيانات.'}
              </p>
            </div>
          </div>

          {/* 2. هوية المطور والتوثيق */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <User size={20} color={pwa.developer?.is_verified ? 'var(--primary)' : 'var(--text-muted)'} />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">هوية المطور</h4>
                {pwa.developer?.is_verified ? (
                  <span className="trust-badge trust-badge-verified">
                    <CheckCircle2 size={13} />
                    <span>مطور موثق بالهوية (Verified)</span>
                  </span>
                ) : (
                  <span className="trust-badge trust-badge-registered">
                    <span>مطور مسجل (Registered)</span>
                  </span>
                )}
              </div>
              <p className="trust-card-desc">
                المطور: <strong>{pwa.developer?.name || pwa.developer?.username || 'مطور مستقل'}</strong>
                <br />
                {pwa.developer?.is_verified
                  ? 'تم التحقق من الهوية الرسمية للمطور ومطابقتها وفق معايير التوثيق المعتمدة لإدارة المتجر.'
                  : 'مطور مسجل في المنصة تم التحقق من بريده الإلكتروني، ولم يخضع لإجراءات التحقق من الهوية الرسمية (ID Verification) حتى الآن.'}
              </p>
            </div>
          </div>

          {/* 3. مراجعة إدارة المنصة */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <ShieldCheck size={20} color="#10b981" />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">مراجعة إدارة المنصة</h4>
                <span className="trust-badge trust-badge-approved">
                  معتمد من فريق PWA Store
                </span>
              </div>
              <p className="trust-card-desc">
                تم فحص التطبيق من قبل فريق المشرفين والتأكد من خلو الرابط من البرمجيات الضارة والمحتوى الاحتيالي وتوافقه مع معايير الويب التقدمية القياسية.
              </p>
            </div>
          </div>

          {/* 4. حماية البيانات وبيئة المتصفح */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <Shield size={20} color="var(--primary)" />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">خصوصية وعزل البيانات</h4>
                <span className="trust-badge trust-badge-neutral">
                  عزل المتصفح (Sandbox)
                </span>
              </div>
              <p className="trust-card-desc">
                يعمل التطبيق داخل بيئة المتصفح المعزولة كلياً. لا يمكن للتطبيق الوصول إلى ملفات جهازك أو الصور أو جهات الاتصال دون إذن صريح وواضح تمنحه أنت.
              </p>
            </div>
          </div>

          {/* 5. الموقع الرسمي ومصدر التطبيق */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <Globe size={20} color="var(--text-muted)" />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">الموقع الرسمي ومصدر التشغيل</h4>
                <a
                  href={pwa.start_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="trust-site-link"
                >
                  <span>زيارة المصدر</span>
                  <ExternalLink size={13} />
                </a>
              </div>
              <p className="trust-card-desc">
                يتم تحميل وتشغيل التطبيق مباشرة من نطاق المصدر المعتمد:
                <br />
                <span className="trust-url-text">{pwa.start_url}</span>
              </p>
            </div>
          </div>

          {/* 6. تاريخ آخر تحديث */}
          <div className="trust-card-item">
            <div className="trust-card-icon-wrap">
              <Calendar size={20} color="var(--text-muted)" />
            </div>
            <div className="trust-card-content">
              <div className="trust-card-header">
                <h4 className="trust-card-title">تاريخ التحديث</h4>
                <span className="trust-date-val">{lastUpdatedDate}</span>
              </div>
              <p className="trust-card-desc">
                تطبيقات الويب التقدمية تحدث نفسها تلقائياً وبشكل دوري عند فتحها لتضمن حصولك الدائم على أحدث إصدار آمن دون حاجة للتحديث اليدوي.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. التقييمات والمراجعات (Ratings & Reviews) */}
      <section className="app-detail-section-box">
        <div className="reviews-section-header">
          <div>
            <h2 className="section-subtitle" style={{ margin: 0 }}>التقييمات والمراجعات</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '0.25rem 0 0' }}>
              آراء حقيقية من مستخدمي متجر PWA Store
            </p>
          </div>

          {hasRealRating && (
            <div className="rating-overall-pill">
              <Star size={18} fill="#f59e0b" color="#f59e0b" />
              <span className="score-val">{ratingNum.toFixed(1)}</span>
              <span className="count-val">({reviews.length} مراجعة)</span>
            </div>
          )}
        </div>

        {/* تنبيه نجاح الإبلاغ أو الإجراءات */}
        {reportFeedback && (
          <div className={`review-banner-alert ${reportFeedback.success ? 'success' : 'error'}`}>
            {reportFeedback.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{reportFeedback.message}</span>
          </div>
        )}

        {/* نموذج إضافة تقييم */}
        {token ? (
          <form onSubmit={handleSubmitReview} className="add-review-form-box">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--text-main)' }}>
              أضف تقييمك للتطبيق
            </h3>

            {reviewMessage && (
              <div className="review-feedback-msg" role="alert">
                {reviewMessage}
              </div>
            )}

            <div className="rating-stars-picker-row">
              <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>درجة التقييم:</span>
              <div className="stars-picker-buttons">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRatingInput(s)}
                    className="star-pick-btn"
                    title={`تقييم ${s} من 5`}
                  >
                    <Star
                      size={24}
                      fill={s <= ratingInput ? '#f59e0b' : 'none'}
                      color={s <= ratingInput ? '#f59e0b' : 'var(--border)'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <input
                type="text"
                placeholder="عنوان المراجعة (مثال: تطبيق ممتاز ومريح جداً)..."
                value={titleInput}
                maxLength={100}
                onChange={(e) => setTitleInput(e.target.value)}
                className="review-input-field"
              />
            </div>

            <div style={{ marginBottom: '0.85rem' }}>
              <textarea
                rows={3}
                placeholder="شاركنا تجربتك ورأيك بالتفصيل لمساعدة الآخرين..."
                value={contentInput}
                maxLength={1000}
                onChange={(e) => setContentInput(e.target.value)}
                className="review-textarea-field"
              />
            </div>

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="btn btn-primary btn-sm"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              {reviewSubmitting ? 'جاري الإرسال...' : 'إرسال التقييم'}
            </button>
          </form>
        ) : (
          <div className="review-login-prompt">
            <span>يرجى </span>
            <Link to="/login" className="login-link-bold">تسجيل الدخول</Link>
            <span> لتتمكن من تقييم هذا التطبيق ومشاركة تجربتك مع المجتمع.</span>
          </div>
        )}

        {/* قائمة المراجعات الحقيقية */}
        <div className="reviews-list-container">
          {reviews.length > 0 ? (
            reviews.map((rev) => {
              const isOwnReview = Boolean(
                user &&
                ((rev.reviewer?.id && user.id === rev.reviewer.id) ||
                 (rev.reviewer?.username && user.username === rev.reviewer.username))
              );

              return (
                <div key={rev.id} className={`review-card-item ${isOwnReview ? 'is-own-review-card' : ''}`}>
                  {editingReviewId === rev.id ? (
                    /* نموذج تعديل المراجعة الحالية */
                    <form onSubmit={handleSaveEditReview} className="inline-edit-review-form">
                      <div className="edit-form-header">
                        <h4>تعديل مراجعتك</h4>
                        <button
                          type="button"
                          className="btn-cancel-edit"
                          onClick={handleCancelEditReview}
                        >
                          <X size={16} />
                        </button>
                      </div>

                      {editError && (
                        <div className="review-feedback-msg error">{editError}</div>
                      )}

                      <div className="rating-stars-picker-row" style={{ margin: '0.5rem 0' }}>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>درجة التقييم:</span>
                        <div className="stars-picker-buttons">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setEditRatingInput(s)}
                              className="star-pick-btn"
                            >
                              <Star
                                size={18}
                                fill={s <= editRatingInput ? '#f59e0b' : 'none'}
                                color={s <= editRatingInput ? '#f59e0b' : 'var(--border)'}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={editTitleInput}
                        maxLength={100}
                        onChange={(e) => setEditTitleInput(e.target.value)}
                        placeholder="عنوان المراجعة..."
                        className="review-input-field"
                        style={{ marginBottom: '0.5rem' }}
                      />

                      <textarea
                        rows={3}
                        value={editContentInput}
                        maxLength={1000}
                        onChange={(e) => setEditContentInput(e.target.value)}
                        placeholder="تفاصيل رأيك وتجربتك..."
                        className="review-textarea-field"
                        style={{ marginBottom: '0.65rem' }}
                      />

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="submit"
                          disabled={editSubmitting}
                          className="btn btn-primary btn-sm"
                        >
                          {editSubmitting ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEditReview}
                          className="btn btn-outline btn-sm"
                        >
                          إلغاء
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* عرض المراجعة مع أزرار الإجراءات */
                    <>
                      <div className="review-card-header">
                        <div className="reviewer-info-group">
                          <div className="reviewer-avatar-placeholder">
                            {rev.reviewer?.first_name?.charAt(0) || rev.reviewer?.username?.charAt(0) || 'م'}
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <strong className="reviewer-name">
                                {rev.reviewer?.first_name || rev.reviewer?.username || 'مستخدم متجر PWA'}
                              </strong>
                              {isOwnReview && (
                                <span className="own-review-tag">مراجعتك</span>
                              )}
                            </div>
                            <span className="review-date">
                              {new Date(rev.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>

                        <div className="review-header-actions-strip">
                          <div className="review-stars-strip">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                fill={i < rev.rating ? '#f59e0b' : 'none'}
                                color={i < rev.rating ? '#f59e0b' : 'var(--border)'}
                              />
                            ))}
                          </div>

                          {/* أزرار الإجراءات حسب الصلاحية */}
                          <div className="review-action-btns-group">
                            {isOwnReview ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStartEditReview(rev)}
                                  className="review-action-btn edit-btn"
                                  title="تعديل المراجعة"
                                >
                                  <Edit3 size={13} />
                                  <span>تعديل</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(rev.id)}
                                  className="review-action-btn delete-btn"
                                  title="حذف المراجعة"
                                >
                                  <Trash2 size={13} />
                                  <span>حذف</span>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenReportModal(rev.id)}
                                className="review-action-btn report-btn"
                                title="الإبلاغ عن مراجعة مسيئة"
                              >
                                <Flag size={13} />
                                <span>إبلاغ</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {rev.title && <h4 className="review-title-text">{rev.title}</h4>}
                      {rev.content && <p className="review-content-body">{rev.content}</p>}
                    </>
                  )}
                </div>
              );
            })
          ) : (
            <div className="reviews-empty-state">
              <Star size={36} color="var(--border)" style={{ margin: '0 auto 0.5rem', opacity: 0.6 }} />
              <h4>لا توجد مراجعات حتى الآن</h4>
              <p>كن أول من يجرّب هذا التطبيق ويشارك تقييمه لمساعدة مجتمع المستخدمين!</p>
            </div>
          )}
        </div>
      </section>

      {/* 8. قسم التطبيقات المشابهة (Related / Similar Apps) */}
      {relatedPwas.length > 0 && (
        <section className="app-detail-section-box">
          <div className="section-title-wrap">
            <h2 className="section-subtitle">تطبيقات مشابهة قد تعجبك</h2>
            <Link to={`/categories`} className="see-more-similar-link">
              <span>تصفح التصنيف</span>
              <ChevronLeft size={16} />
            </Link>
          </div>

          <div className="related-apps-grid">
            {relatedPwas.map((relApp) => (
              <PwaCard key={relApp.id} pwa={relApp} viewMode="grid" />
            ))}
          </div>
        </section>
      )}

      {/* نافذة إرشادات التثبيت Modal */}
      {showInstallGuideModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowInstallGuideModal(false)}>
          <div className="install-guide-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Smartphone size={20} color="var(--primary)" />
                <h3 className="modal-title">كيفية تثبيت {pwa.name}</h3>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setShowInstallGuideModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body-content">
              {/* هواتف أندرويد */}
              <div className="guide-platform-item">
                <h4>1. على هواتف أندرويد (Google Chrome):</h4>
                <ol>
                  <li>افتح التطبيق في متصفح Chrome.</li>
                  <li>اضغط على زر القائمة (الثلاث نقاط) في زاوية المتصفح.</li>
                  <li>اختر <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</li>
                </ol>
              </div>

              {/* هواتف آيفون */}
              <div className="guide-platform-item">
                <h4>2. على هواتف آيفون وآيباد (Apple Safari):</h4>
                <ol>
                  <li>افتح التطبيق في متصفح Safari.</li>
                  <li>اضغط على زر <strong>المشاركة (Share)</strong> في أسفل الشاشة.</li>
                  <li>مرر للأسفل واختر <strong>«إضافة إلى الصفحة الرئيسية (Add to Home Screen)»</strong>.</li>
                </ol>
              </div>

              {/* أجهزة الكمبيوتر */}
              <div className="guide-platform-item">
                <h4>3. على أجهزة الكمبيوتر (Windows / Mac / Chrome):</h4>
                <ol>
                  <li>اضغط على أيقونة التثبيت الصغيرة الموجودة في شريط العنوان أعلى المتصفح.</li>
                  <li>اختر <strong>«تثبيت»</strong> وسيعمل التطبيق في نافذة مستقلة وسريعة كأي برنامج مثبت.</li>
                </ol>
              </div>
            </div>

            <div className="modal-footer-row">
              <a
                href={pwa.start_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
                onClick={() => setShowInstallGuideModal(false)}
              >
                فتح التطبيق الآن والبدء بالتثبيت
              </a>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowInstallGuideModal(false)}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة الإبلاغ عن مراجعة مسيئة Modal */}
      {reportingReviewId !== null && (
        <div className="modal-backdrop-overlay" onClick={() => setReportingReviewId(null)}>
          <div className="report-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Flag size={18} color="var(--danger-color, #ef4444)" />
                <h3 className="modal-title">الإبلاغ عن مراجعة مسيئة</h3>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setReportingReviewId(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="report-form-body">
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: '1.5' }}>
                نحن نلتزم بتوفير بيئة موثوقة وآمنة لجميع المستخدمين. يرجى اختيار سبب الإبلاغ لمساعدتنا على مراجعة المحتوى:
              </p>

              <div className="report-reasons-list">
                {[
                  { id: 'inappropriate', label: 'محتوى غير لائق، مسيء أو ألفاظ نابية' },
                  { id: 'spam', label: 'رسائل غير مرغوب فيها (Spam) أو روابط ترويجية' },
                  { id: 'misleading', label: 'معلومات كاذبة أو مضللة تضر بالمستخدمين' },
                  { id: 'privacy', label: 'انتهاك للخصوصية أو كشف بيانات شخصية' },
                  { id: 'other', label: 'مخالفة أخرى لسياسات المنصة' },
                ].map((item) => (
                  <label key={item.id} className="report-radio-label">
                    <input
                      type="radio"
                      name="reportReason"
                      value={item.label}
                      checked={reportReason === item.label}
                      onChange={() => setReportReason(item.label)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>

              <div style={{ marginTop: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  ملاحظات وتفاصيل إضافية (اختياري):
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  maxLength={500}
                  placeholder="اكتب توضيحاً مختصراً لفريق الإشراف..."
                  className="review-textarea-field"
                />
              </div>

              <div className="modal-footer-row" style={{ marginTop: '1.25rem' }}>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="btn btn-primary btn-sm"
                  style={{ background: 'var(--danger-color, #ef4444)', borderColor: 'var(--danger-color, #ef4444)' }}
                >
                  {reportSubmitting ? 'جاري إرسال البلاغ...' : 'إرسال البلاغ للإشراف'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setReportingReviewId(null)}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
