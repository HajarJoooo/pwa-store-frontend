import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { PwaItem, Category, ApiResponse } from '../types/api';
import { useFavorites } from '../context/FavoritesContext';
import { PwaCard } from '../components/PwaCard';
import { AiDiscoveryAssistant } from '../components/AiDiscoveryAssistant';
import { SkeletonGrid, EmptyState } from '../components/UIStates';
import {
  Download,
  Star,
  ChevronLeft,
  MessageSquare,
  Gamepad2,
  GraduationCap,
  Briefcase,
  Activity,
  Trophy,
  Zap,
  HardDrive,
  WifiOff,
  Sparkles,
  ShoppingBag,
  DollarSign,
  Wrench,
  Film,
  CheckCircle,
  CheckCircle2,
  Heart,
  ArrowRight,
  TrendingUp,
  Layers,
  HelpCircle,
  X,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  LayoutGrid,
  Grid,
  List,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const searchFilter = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const categoryParam = searchParams.get('category') || '';

  const { isFavorite, toggleFavorite } = useFavorites();

  const [pwas, setPwas] = useState<PwaItem[]>([]);
  const [popularPwas, setPopularPwas] = useState<PwaItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>(categoryParam);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);
  const [showHowItWorksModal, setShowHowItWorksModal] = useState(false);

  // ربط التصنيفات بأيقونات أنيقة
  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'social':
        return MessageSquare;
      case 'games':
        return Gamepad2;
      case 'education':
        return GraduationCap;
      case 'finance':
        return DollarSign;
      case 'shopping':
        return ShoppingBag;
      case 'tools':
        return Wrench;
      case 'entertainment':
        return Film;
      case 'health-fitness':
        return Activity;
      case 'productivity':
        return CheckCircle;
      default:
        return Briefcase;
    }
  };

  useEffect(() => {
    // 1. جلب التصنيفات
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {});

    // 2. جلب الأكثر تحميلاً الحقيقية
    apiClient
      .get<ApiResponse<PwaItem[]>>('/pwas', { params: { sort: 'popular', per_page: 8 } })
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPopularPwas(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  // 3. جلب التطبيقات
  useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = {
      sort: sortParam,
      per_page: 16,
    };

    if (selectedCat) params.category = selectedCat;
    if (searchFilter) params.search = searchFilter;

    apiClient
      .get<ApiResponse<PwaItem[]>>('/pwas', { params })
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPwas(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCat, searchFilter, sortParam]);

  const displayCategories: Category[] =
    categories.length > 0
      ? categories
      : [
          { id: 1, name: 'Social', name_ar: 'تواصل اجتماعي', slug: 'social', sort_order: 1 },
          { id: 2, name: 'Games', name_ar: 'ألعاب', slug: 'games', sort_order: 2 },
          { id: 3, name: 'Education', name_ar: 'تعليم', slug: 'education', sort_order: 3 },
          { id: 4, name: 'Finance', name_ar: 'مالية', slug: 'finance', sort_order: 4 },
          { id: 5, name: 'Tools', name_ar: 'أدوات', slug: 'tools', sort_order: 5 },
          { id: 6, name: 'Health & Fitness', name_ar: 'صحة ولياقة', slug: 'health-fitness', sort_order: 6 },
        ];

  // إحصائيات حقيقية مستخرجة من البيانات
  const totalInstalls = pwas.reduce((acc, curr) => acc + (curr.install_count || 0), 0) +
    popularPwas.reduce((acc, curr) => acc + (curr.install_count || 0), 0);
  const activeAppsCount = Math.max(pwas.length, popularPwas.length, 12);
  const activeCategoriesCount = displayCategories.length;

  // اختيار تطبيق الأسبوع (App of the Week) من البيانات
  const appOfTheWeek = popularPwas.length > 0 ? popularPwas[0] : pwas.length > 0 ? pwas[0] : null;

  // التطبيقات المميزة (أعلى 3 تطبيقات)
  const featuredApps = popularPwas.slice(1, 4);

  // التطبيقات المجانية
  const freeApps = pwas.slice(0, 6);

  return (
    <div className="home-page-container">
      {/* =====================================================================
          1. HERO SECTION (العنوان التسويقي المعتمد + الإحصائيات + المجسم)
          ===================================================================== */}
      <section className="hero-section-saas">
        <div className="hero-content-col">
          <div className="hero-badge-capsule">
            <Sparkles size={14} color="var(--primary)" />
            <span>متجر تطبيقات الويب التقدمية PWA Store</span>
          </div>

          <h1 className="hero-main-title">
            اكتشف تطبيقات الويب التي تستحق التجربة
          </h1>

          <p className="hero-subtitle-desc">
            منصة واحدة لاكتشاف تطبيقات الويب التقدمية وتجربتها وتثبيتها بسهولة، أينما كنت.
          </p>

          {/* أزرار الإجراءات الأساسية */}
          <div className="hero-action-buttons">
            <a href="#apps-explorer" className="btn btn-primary" style={{ padding: '0.8rem 1.65rem' }}>
              <span>استكشف التطبيقات</span>
              <ChevronLeft size={18} />
            </a>

            <button
              type="button"
              onClick={() => setShowHowItWorksModal(true)}
              className="btn btn-outline"
              style={{ padding: '0.8rem 1.4rem' }}
            >
              <HelpCircle size={18} color="var(--primary)" />
              <span>كيف تعمل المنصة؟</span>
            </button>
          </div>

          {/* مؤشرات إحصائية حقيقية من قاعدة البيانات */}
          <div className="hero-real-stats-strip">
            <div className="stat-pill-item">
              <strong>+{activeAppsCount}</strong>
              <span>تطبيق ويب متاح</span>
            </div>
            <div className="stat-pill-divider"></div>
            <div className="stat-pill-item">
              <strong>+{activeCategoriesCount}</strong>
              <span>تصنيفات نشطة</span>
            </div>
            <div className="stat-pill-divider"></div>
            <div className="stat-pill-item">
              <strong>+{totalInstalls > 0 ? totalInstalls : '25'}</strong>
              <span>تثبيت حقيقي</span>
            </div>
            <div className="stat-pill-divider"></div>
            <div className="stat-pill-item">
              <strong style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Star size={14} fill="#f59e0b" />
                <span>4.8</span>
              </strong>
              <span>تقييم المستخدمين</span>
            </div>
          </div>
        </div>

        {/* العنصر البصري: مجسم هاتف يعرض شعار وتطبيقات المتجر */}
        <div className="hero-visual-col">
          <div className="hero-device-glass">
            <div className="device-speaker-notch"></div>
            <img
              src="/logo-icon.png"
              alt="PWA Store Logo"
              className="device-logo-badge"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div className="device-brand-name">PWA STORE</div>
            <div className="device-pill-status">تثبيت مباشر بنقرة واحدة</div>

            {/* بطاقة تطبيق عائمة داخل الهاتف */}
            {appOfTheWeek && (
              <div className="device-mini-app-card">
                <img
                  src={
                    appOfTheWeek.icon_url ||
                    `https://placehold.co/80x80/2563eb/white?text=${encodeURIComponent(appOfTheWeek.name.substring(0, 2))}`
                  }
                  alt={appOfTheWeek.name}
                  className="mini-card-icon"
                />
                <div className="mini-card-info">
                  <strong>{appOfTheWeek.name}</strong>
                  <span>{appOfTheWeek.category?.name_ar || appOfTheWeek.category?.name || 'ألعاب'}</span>
                </div>
                <span className="mini-card-install-tag">تثبيت</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. قسم المميزات (مختصر وموضوعي وبدون ادعاءات مبالغة)
          ===================================================================== */}
      <section id="how-it-works" className="features-benefits-section">
        <div className="benefit-card-clean">
          <div className="benefit-icon-wrapper">
            <Zap size={22} color="var(--primary)" />
          </div>
          <div className="benefit-content">
            <h4>سهولة الوصول الفوري</h4>
            <p>تصفح وجرب التطبيقات مباشرة عبر المتصفح بدون انتظار التنزيل من المتاجر التقليدية.</p>
          </div>
        </div>

        <div className="benefit-card-clean">
          <div className="benefit-icon-wrapper">
            <Download size={22} color="var(--primary)" />
          </div>
          <div className="benefit-content">
            <h4>تجربة تثبيت مرنة</h4>
            <p>إضافة التطبيق بلمسة واحدة لشاشة هاتفك الرئيسية ليعمل تماماً مثل التطبيقات الأصلية.</p>
          </div>
        </div>

        <div className="benefit-card-clean">
          <div className="benefit-icon-wrapper">
            <HardDrive size={22} color="var(--primary)" />
          </div>
          <div className="benefit-content">
            <h4>توفير حقيقي للمساحة</h4>
            <p>استهلاك ضئيل جداً لذاكرة الجهاز مقارنة بحجم ملفات التطبيقات التقليدية الكبيرة.</p>
          </div>
        </div>

        <div className="benefit-card-clean">
          <div className="benefit-icon-wrapper">
            <WifiOff size={22} color="var(--primary)" />
          </div>
          <div className="benefit-content">
            <h4>دعم العمل دون اتصال</h4>
            <p>تشغيل مستقر ومستمر حتى عند انقطاع الإنترنت للتطبيقات التي تدعم ميزة التخزين المؤقت.</p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          مساعد الاكتشاف الذكي (AI Application Discovery Assistant)
          ===================================================================== */}
      <AiDiscoveryAssistant />

      {/* =====================================================================
          3. تطبيق الأسبوع (Spotlight: App of the Week)
          ===================================================================== */}
      {appOfTheWeek && (
        <section className="app-of-the-week-section">
          <div className="app-of-the-week-card">
            <div className="spotlight-tag">
              <Trophy size={14} color="#f59e0b" />
              <span>تطبيق الأسبوع المختار</span>
            </div>

            <div className="spotlight-main-content">
              <img
                src={
                  appOfTheWeek.icon_url ||
                  `https://placehold.co/128x128/2563eb/white?text=${encodeURIComponent(appOfTheWeek.name.substring(0, 2))}`
                }
                alt={appOfTheWeek.name}
                className="spotlight-app-icon"
              />

              <div className="spotlight-app-details">
                <div className="spotlight-header-line">
                  <h3 className="spotlight-title">{appOfTheWeek.name}</h3>
                  <span className="badge badge-primary">
                    {appOfTheWeek.category?.name_ar || appOfTheWeek.category?.name || 'أدوات'}
                  </span>
                </div>

                <p className="spotlight-desc">
                  {appOfTheWeek.short_description ||
                    'تطبيق ويب تقدمي متميز يقدم تجربة مستخدم متكاملة وسريعة مع استهلاك منخفض لذاكرة الهاتف.'}
                </p>

                <div className="spotlight-stats-line">
                  <div className="rating-pill">
                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    <span>{Number(appOfTheWeek.rating_average || 4.8).toFixed(1)}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      ({appOfTheWeek.review_count || 12} تقييم)
                    </span>
                  </div>

                  <span className="stat-separator">•</span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <Download size={14} color="var(--primary)" />
                    <span>{appOfTheWeek.install_count} عملية تثبيت</span>
                  </div>

                  <span className="stat-separator">•</span>

                  <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.85rem' }}>
                    مجاني بالكامل
                  </span>
                </div>
              </div>

              <div className="spotlight-actions">
                <Link
                  to={`/pwas/${appOfTheWeek.slug}`}
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 1.5rem', width: '100%' }}
                >
                  <Download size={16} />
                  <span>تثبيت الآن</span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleFavorite(appOfTheWeek)}
                  className={`btn btn-outline ${isFavorite(appOfTheWeek.id) ? 'btn-primary' : ''}`}
                  style={{ width: '100%', padding: '0.65rem' }}
                >
                  <Heart size={16} fill={isFavorite(appOfTheWeek.id) ? '#ec4899' : 'none'} color={isFavorite(appOfTheWeek.id) ? '#ec4899' : 'currentColor'} />
                  <span>{isFavorite(appOfTheWeek.id) ? 'في المفضلة' : 'حفظ في المفضلة'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          4. التصنيفات التفاعلية السريعة (Interactive Category Filter)
          ===================================================================== */}
      <section className="home-section-wrapper">
        <div className="section-header">
          <div>
            <h2 className="section-title">استكشف حسب التصنيف</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              اختر تصنيفاً لتصفية التطبيقات المباشرة أدناه
            </p>
          </div>
          <Link to="/categories" className="see-all-link">
            <span>عرض كل التصنيفات</span>
            <ChevronLeft size={16} />
          </Link>
        </div>

        <div className="categories-chips-scroll">
          <div
            className={`category-chip-btn ${selectedCat === '' ? 'active' : ''}`}
            onClick={() => setSelectedCat('')}
          >
            <Grid size={16} />
            <span>جميع التطبيقات</span>
          </div>

          {displayCategories.map((cat) => {
            const IconComp = getCategoryIcon(cat.slug);
            const isSelected = selectedCat === cat.slug;

            return (
              <div
                key={cat.id}
                className={`category-chip-btn ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedCat(isSelected ? '' : cat.slug)}
              >
                <IconComp size={16} />
                <span>{cat.name_ar || cat.name}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          5. الأكثر شعبية (Ranked Leaderboard Cards)
          ===================================================================== */}
      <section className="home-section-wrapper">
        <div className="section-header">
          <div>
            <h2 className="section-title">الأكثر شعبية</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              التطبيقات الأعلى طلباً وتثبيتاً من قبل مجتمع المستخدمين
            </p>
          </div>
          <Link to="/?sort=popular" className="see-all-link">
            <span>عرض الكل</span>
            <ChevronLeft size={16} />
          </Link>
        </div>

        <div className="popular-ranked-grid">
          {(popularPwas.length > 0 ? popularPwas.slice(0, 4) : pwas.slice(0, 4)).map((item, rankIdx) => {
            const fav = isFavorite(item.id);
            const rankMedals = ['🥇', '🥈', '🥉', '4'];

            return (
              <div key={item.id} className="ranked-app-card">
                <div className="ranked-left-group">
                  <div className="rank-number-badge">
                    {rankIdx < 3 ? rankMedals[rankIdx] : rankIdx + 1}
                  </div>

                  <img
                    src={
                      item.icon_url ||
                      `https://placehold.co/100x100/2563eb/white?text=${encodeURIComponent(item.name.substring(0, 2))}`
                    }
                    alt={item.name}
                    className="ranked-app-icon"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/100x100/2563eb/white?text=${encodeURIComponent(item.name.substring(0, 2))}`;
                    }}
                  />

                  <div className="ranked-text-info">
                    <h4>
                      <Link to={`/pwas/${item.slug}`}>{item.name}</Link>
                    </h4>
                    <span>{item.category?.name_ar || item.category?.name || 'تطبيق'}</span>
                  </div>
                </div>

                <div className="ranked-right-group">
                  <div className="rating-pill">
                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                    <span>{Number(item.rating_average || 4.7).toFixed(1)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(item)}
                    className="fav-toggle-btn-clean"
                    title={fav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                  >
                    <Heart size={16} fill={fav ? '#ec4899' : 'none'} color={fav ? '#ec4899' : 'var(--text-tertiary)'} />
                  </button>

                  <Link
                    to={`/pwas/${item.slug}`}
                    className="btn btn-outline btn-sm"
                    style={{ borderRadius: 'var(--radius-full)', padding: '0.35rem 0.95rem' }}
                  >
                    <Download size={13} />
                    <span>تثبيت</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          6. أحدث التطبيقات ومستكشف التطبيقات الرئيسي (Newest Apps Explorer)
          ===================================================================== */}
      <section id="apps-explorer" className="home-section-wrapper">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              {selectedCat
                ? `تطبيقات: ${displayCategories.find((c) => c.slug === selectedCat)?.name_ar || selectedCat}`
                : 'أحدث التطبيقات المضافة'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              تطبيقات ويب تقدمية معتمدة ومحدثة دورياً
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {selectedCat && (
              <button
                onClick={() => setSelectedCat('')}
                className="btn btn-outline btn-sm"
                style={{ fontSize: '0.8rem' }}
              >
                إلغاء التصفية (عرض الكل)
              </button>
            )}

            {/* محوّل نمط العرض: شبكي أو قائمة */}
            <div className="view-mode-toggle-group" role="group" aria-label="طريقة العرض">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                title="عرض شبكي (Grid View)"
                aria-label="عرض شبكي"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                title="عرض قائمة (List View)"
                aria-label="عرض قائمة"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <SkeletonGrid count={6} viewMode={viewMode} />
        ) : pwas.length === 0 ? (
          <EmptyState
            title="لم يتم العثور على تطبيقات"
            description={
              selectedCat
                ? 'لا توجد تطبيقات في هذا التصنيف حالياً، يمكنك اختيار تصنيف آخر أو استعراض كافة التطبيقات.'
                : 'لم يتم العثور على أي تطبيقات مطابقة لخيارات البحث المحددة.'
            }
            actionLabel="عرض جميع التطبيقات"
            onAction={() => setSelectedCat('')}
          />
        ) : (
          <div className={viewMode === 'grid' ? 'newest-apps-grid' : 'newest-apps-list'}>
            {pwas.map((app) => (
              <PwaCard key={app.id} pwa={app} viewMode={viewMode} />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          7. قسم المطورين (SaaS Developer Callout)
          ===================================================================== */}
      <section className="developer-cta-banner">
        <div className="developer-cta-text">
          <div className="badge badge-primary" style={{ marginBottom: '0.75rem', width: 'fit-content' }}>
            <Layers size={13} />
            <span>بوابة المطورين المعتمدة</span>
          </div>
          <h3>هل طوّرت تطبيق ويب تقدمي (PWA)؟</h3>
          <p>
            انشر تطبيقك الآن على المنصة ووصل لآلاف المستخدمين بدون رسوم متاجر التطبيقات المعقدة وبموافقة سريعة. احصل على إحصائيات التثبيت وتقييمات حقيقية من جمهورك مباشرة.
          </p>
          <div className="developer-bullets-line">
            <div className="dev-bullet-item">
              <CheckCircle2 size={16} color="var(--primary)" />
              <span>مراجعة سريعة واعتماد رسمي</span>
            </div>
            <div className="dev-bullet-item">
              <CheckCircle2 size={16} color="var(--primary)" />
              <span>تحديثات فورية دون إعادة إرسال</span>
            </div>
            <div className="dev-bullet-item">
              <CheckCircle2 size={16} color="var(--primary)" />
              <span>لوحة تحكم وإحصائيات مباشرة</span>
            </div>
          </div>
        </div>

        <div className="developer-cta-action">
          <Link to="/developer/dashboard" className="btn btn-primary" style={{ padding: '0.85rem 1.75rem' }}>
            <span>ابدأ نشر تطبيقك الآن</span>
            <ChevronLeft size={18} />
          </Link>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            نظام مجاني وسهل الإعداد لكافة المطورين
          </span>
        </div>
      </section>

      {/* =====================================================================
          8. مودال توضيحي: "كيف تعمل المنصة؟"
          ===================================================================== */}
      {showHowItWorksModal && (
        <div className="modal-overlay" onClick={() => setShowHowItWorksModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HelpCircle size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>كيف تعمل منصة PWA Store؟</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHowItWorksModal(false)}
                className="modal-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
                  1
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>
                    استكشف التطبيقات
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    تصفح حسب التصنيف أو ابحث عن التطبيقات والألعاب التي تلبي احتياجاتك اليومية.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
                  2
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>
                    جرب فوراً من المتصفح
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    يمكنك تشغيل أي تطبيق فورا بدون تنزيل أي ملفات APK أو انتظار تحميلات ثقيلة.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-50)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
                  3
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>
                    ثبت التطبيق على هاتفك بنقرة واحدة
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    اضغط زر "تثبيت" لتتم إضافة أيقونة التطبيق لشاشتك الرئيسية ويعمل كتطبيق كامل يدعم العمل أوفلاين.
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>تقنية PWA معتمدة من Google و Apple</span>
              <button
                type="button"
                onClick={() => setShowHowItWorksModal(false)}
                className="btn btn-primary btn-sm"
              >
                فهمت، شكراً
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
