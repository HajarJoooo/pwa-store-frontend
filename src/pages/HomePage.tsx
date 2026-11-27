import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { PwaItem, Category, ApiResponse } from '../types/api';
import { PwaCard } from '../components/PwaCard';
import { SkeletonGrid, EmptyState } from '../components/UIStates';
import {
  Star,
  ChevronLeft,
  Download,
  Sparkles,
  TrendingUp,
  Clock,
  Grid,
  CheckCircle2,
  Code2,
} from 'lucide-react';

type PlayTab = 'for-you' | 'top-charts' | 'newest' | 'free';

export const HomePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const searchFilter = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || '';
  const categoryParam = searchParams.get('category') || '';

  const [activeTab, setActiveTab] = useState<PlayTab>(() => {
    if (sortParam === 'popular') return 'top-charts';
    if (sortParam === 'newest') return 'newest';
    return 'for-you';
  });

  const [pwas, setPwas] = useState<PwaItem[]>([]);
  const [popularPwas, setPopularPwas] = useState<PwaItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>(categoryParam);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCat(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    if (sortParam === 'popular') setActiveTab('top-charts');
    else if (sortParam === 'newest') setActiveTab('newest');
  }, [sortParam]);

  useEffect(() => {
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {});

    apiClient
      .get<ApiResponse<PwaItem[]>>('/pwas', { params: { sort: 'popular', per_page: 10 } })
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPopularPwas(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = {
      sort: activeTab === 'top-charts' ? 'popular' : 'newest',
      per_page: 24,
    };

    if (selectedCat) params.category = selectedCat;
    if (searchFilter) params.search = searchFilter;

    apiClient
      .get<ApiResponse<PwaItem[]>>('/pwas', { params })
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          let list = res.data.data;
          if (activeTab === 'free') {
            list = list.filter((item) => item.is_free !== false && Number(item.price ?? 0) === 0);
          }
          setPwas(list);
        } else {
          setPwas([]);
        }
      })
      .catch(() => {
        setPwas([]);
      })
      .finally(() => setLoading(false));
  }, [activeTab, selectedCat, searchFilter]);

  const featuredApp = popularPwas[0] || pwas[0] || null;
  const recommendedApps = pwas.slice(0, 10);
  const topChartsApps = (popularPwas.length > 0 ? popularPwas : pwas).slice(0, 6);

  const getFallbackIcon = (name: string) =>
    `https://placehold.co/128x128/2563eb/white?text=${encodeURIComponent(name.substring(0, 2))}`;

  return (
    <div style={{ width: '100%' }}>
      {/* شريط تبويبات قوقل بلاي العلوي */}
      <div className="gp-tabs-bar" role="tablist" aria-label="أقسام المتجر">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'for-you'}
          className={`gp-tab-btn ${activeTab === 'for-you' ? 'active' : ''}`}
          onClick={() => setActiveTab('for-you')}
        >
          <Sparkles size={16} />
          <span>لك</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'top-charts'}
          className={`gp-tab-btn ${activeTab === 'top-charts' ? 'active' : ''}`}
          onClick={() => setActiveTab('top-charts')}
        >
          <TrendingUp size={16} />
          <span>الأكثر طلباً</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'newest'}
          className={`gp-tab-btn ${activeTab === 'newest' ? 'active' : ''}`}
          onClick={() => setActiveTab('newest')}
        >
          <Clock size={16} />
          <span>الأحدث</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'free'}
          className={`gp-tab-btn ${activeTab === 'free' ? 'active' : ''}`}
          onClick={() => setActiveTab('free')}
        >
          <CheckCircle2 size={16} />
          <span>المجانية</span>
        </button>

        <Link to="/categories" className="gp-tab-btn">
          <Grid size={16} />
          <span>التصنيفات</span>
        </Link>
      </div>

      {/* شريط تصنيفات سريع (Chips) */}
      {categories.length > 0 && (
        <div className="categories-chips-scroll" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`category-chip-btn ${selectedCat === '' ? 'active' : ''}`}
            onClick={() => setSelectedCat('')}
          >
            <span>الكل</span>
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              className={`category-chip-btn ${selectedCat === cat.slug ? 'active' : ''}`}
              onClick={() => setSelectedCat(selectedCat === cat.slug ? '' : cat.slug)}
            >
              <span>{cat.name_ar || cat.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* بانر التطبيق المميز (في تبويب "لك" فقط وبدون بحث) */}
      {activeTab === 'for-you' && !selectedCat && !searchFilter && featuredApp && (
        <div className="gp-featured-banner">
          <div className="gp-featured-info">
            <img
              src={featuredApp.icon_url || getFallbackIcon(featuredApp.name)}
              alt={featuredApp.name}
              className="gp-featured-icon"
            />
            <div className="gp-featured-text">
              <span className="gp-featured-badge">اختيار المحررين</span>
              <h2>{featuredApp.name}</h2>
              <p>{featuredApp.short_description}</p>
            </div>
          </div>
          <Link to={`/pwas/${featuredApp.slug}`} className="gp-featured-cta">
            <Download size={15} />
            <span>تثبيت</span>
          </Link>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={6} />
      ) : pwas.length === 0 ? (
        <EmptyState
          title="لا توجد تطبيقات مطابقة"
          description="جرّب اختيار تصنيف آخر أو مسح كلمة البحث لعرض جميع التطبيقات."
        />
      ) : (
        <>
          {/* 1. مقترحة لك (شريط أفقي مثل قوقل بلاي) */}
          {activeTab === 'for-you' && !selectedCat && !searchFilter && (
            <section className="gp-section">
              <div className="gp-section-head">
                <h2 className="gp-section-title">مقترحة لك</h2>
                <Link to="/search" className="gp-section-more">
                  <span>عرض الكل</span>
                  <ChevronLeft size={16} />
                </Link>
              </div>
              <div className="gp-carousel">
                {recommendedApps.map((app) => (
                  <Link key={app.id} to={`/pwas/${app.slug}`} className="gp-tile">
                    <img
                      src={app.icon_url || getFallbackIcon(app.name)}
                      alt={app.name}
                      className="gp-tile-icon"
                      loading="lazy"
                    />
                    <span className="gp-tile-name">{app.name}</span>
                    <span className="gp-tile-meta">
                      <span>{Number(app.rating_average || 4.5).toFixed(1)}</span>
                      <Star size={11} fill="#f59e0b" color="#f59e0b" />
                      <span>• {app.is_free === false ? `${app.price} ر.س` : 'مجاني'}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 2. قائمة الأكثر تحميلاً (Top Charts 1, 2, 3...) */}
          {(activeTab === 'for-you' || activeTab === 'top-charts') && !searchFilter && topChartsApps.length > 0 && (
            <section className="gp-section">
              <div className="gp-section-head">
                <h2 className="gp-section-title">الأكثر تحميلاً</h2>
                <button
                  type="button"
                  className="gp-section-more"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                  onClick={() => setActiveTab('top-charts')}
                >
                  <span>المزيد</span>
                  <ChevronLeft size={16} />
                </button>
              </div>

              <div className="gp-ranked-grid">
                {topChartsApps.map((app, idx) => (
                  <Link key={app.id} to={`/pwas/${app.slug}`} className="gp-rank-row">
                    <span className="gp-rank-num">{idx + 1}</span>
                    <img
                      src={app.icon_url || getFallbackIcon(app.name)}
                      alt={app.name}
                      className="gp-rank-icon"
                      loading="lazy"
                    />
                    <div className="gp-rank-info">
                      <h4>{app.name}</h4>
                      <div className="gp-rank-sub">
                        <span>{app.category?.name_ar || app.category?.name || 'تطبيق'}</span>
                        <span>•</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                          {Number(app.rating_average || 4.5).toFixed(1)}
                          <Star size={11} fill="#f59e0b" color="#f59e0b" />
                        </span>
                        <span>•</span>
                        <span>{app.install_count} تثبيت</span>
                      </div>
                    </div>
                    <span className="gp-install-pill">تثبيت</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 3. جميع التطبيقات / نتائج التصفية */}
          <section className="gp-section">
            <div className="gp-section-head">
              <h2 className="gp-section-title">
                {searchFilter
                  ? `نتائج البحث: "${searchFilter}"`
                  : selectedCat
                  ? `تطبيقات ${categories.find((c) => c.slug === selectedCat)?.name_ar || selectedCat}`
                  : activeTab === 'newest'
                  ? 'أحدث التطبيقات'
                  : activeTab === 'free'
                  ? 'التطبيقات المجانية'
                  : 'استكشف التطبيقات'}
              </h2>
            </div>

            <div className="gp-apps-grid">
              {pwas.map((app) => (
                <PwaCard key={app.id} pwa={app} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* دعوة مبسطة للمطورين في أسفل الصفحة */}
      <div className="gp-account-card" style={{ marginTop: '1rem' }}>
        <div className="gp-account-left">
          <div className="gp-setting-icon" style={{ background: 'var(--primary-50)', color: 'var(--primary)' }}>
            <Code2 size={20} />
          </div>
          <div className="gp-account-meta">
            <h2 style={{ fontSize: '0.96rem' }}>هل لديك تطبيق ويب تقدمي؟</h2>
            <p>انشر تطبيقك مجاناً ليصل للمستخدمين عبر PWA Store</p>
          </div>
        </div>
        <Link to="/developer/dashboard" className="btn btn-primary" style={{ borderRadius: '999px', padding: '0.5rem 1.15rem' }}>
          لوحة المطور
        </Link>
      </div>
    </div>
  );
};
