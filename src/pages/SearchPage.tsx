import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { PwaItem, Category, ApiResponse } from '../types/api';
import { PwaCard } from '../components/PwaCard';
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  ArrowUpDown,
  Filter,
  Check,
  RotateCcw,
  LayoutGrid,
  List,
  AlertCircle,
  Folder,
} from 'lucide-react';
import {
  normalizeArabic,
  detectSemanticIntent,
  scorePwaMatch,
  saveSearchQuery,
  type SemanticIntent,
} from '../lib/searchUtils';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryParam = searchParams.get('q') || searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const priceParam = searchParams.get('price') || 'all';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  const [inputVal, setInputVal] = useState<string>(queryParam);
  const [pwas, setPwas] = useState<PwaItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // بيانات الترقيم Pagination
  const [currentPage, setCurrentPage] = useState<number>(pageParam || 1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalResults, setTotalResults] = useState<number>(0);

  // طريقة العرض: شبكي أو قائمة
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // الكشف الدلالي
  const [detectedIntent, setDetectedIntent] = useState<SemanticIntent | null>(null);
  const [isSemanticFallback, setIsSemanticFallback] = useState<boolean>(false);

  // كاش داخلي لمنع تكرار طلبات نفس الصفحة
  const searchCacheRef = useRef<Record<string, { data: PwaItem[]; meta: any }>>({});

  // جلب التصنيفات
  useEffect(() => {
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  // تحديث حقل الإدخال عند تغيير الـ URL
  useEffect(() => {
    setInputVal(queryParam);
  }, [queryParam]);

  // تنفيذ البحث الرئيسي مع إدارة الفلاتر والصفحات
  useEffect(() => {
    setLoading(true);
    setError(null);
    setIsSemanticFallback(false);

    // الكشف الدلالي عن مقصد البحث
    const intent = detectSemanticIntent(queryParam);
    setDetectedIntent(intent);

    if (queryParam.trim()) {
      saveSearchQuery(queryParam.trim());
    }

    const cacheKey = `${queryParam}|${categoryParam}|${sortParam}|${priceParam}|${currentPage}`;
    if (searchCacheRef.current[cacheKey]) {
      const cached = searchCacheRef.current[cacheKey];
      setPwas(cached.data);
      setTotalPages(cached.meta?.last_page || 1);
      setTotalResults(cached.meta?.total || cached.data.length);
      setLoading(false);
      return;
    }

    const params: Record<string, any> = {
      per_page: 12,
      page: currentPage,
      sort: sortParam,
    };

    if (queryParam.trim()) params.search = queryParam.trim();
    if (categoryParam) params.category = categoryParam;

    apiClient
      .get<ApiResponse<PwaItem[]>>('/pwas', { params })
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          let items = res.data.data;
          let meta = res.data.meta;

          // إذا لم نجد نتائج للبحث النصي ولكن وجدنا قصداً دلالياً (مثال: "إدارة المصاريف")
          // نقوم تلقائياً بالبحث الدلالي عن طريق جلب تصنيف القصد
          if (items.length === 0 && intent && !categoryParam) {
            apiClient
              .get<ApiResponse<PwaItem[]>>('/pwas', {
                params: {
                  category: intent.categorySlug,
                  per_page: 12,
                  sort: sortParam,
                },
              })
              .then((fallbackRes) => {
                if (fallbackRes.data.success && Array.isArray(fallbackRes.data.data) && fallbackRes.data.data.length > 0) {
                  const sorted = fallbackRes.data.data.sort(
                    (a, b) => scorePwaMatch(b, queryParam, intent) - scorePwaMatch(a, queryParam, intent)
                  );
                  setPwas(sorted);
                  setTotalResults(fallbackRes.data.meta?.total || sorted.length);
                  setTotalPages(fallbackRes.data.meta?.last_page || 1);
                  setIsSemanticFallback(true);
                } else {
                  setPwas([]);
                  setTotalResults(0);
                  setTotalPages(1);
                }
              })
              .catch(() => {
                setPwas([]);
                setTotalResults(0);
              });
          } else {
            // ترتيب النتائج مع الأخذ بعين الاعتبار المطابقة الدلالية
            if (queryParam.trim()) {
              items = items.sort(
                (a, b) => scorePwaMatch(b, queryParam, intent) - scorePwaMatch(a, queryParam, intent)
              );
            }
            setPwas(items);
            setTotalResults(meta?.total || items.length);
            setTotalPages(meta?.last_page || 1);

            searchCacheRef.current[cacheKey] = { data: items, meta };
          }
        } else {
          setPwas([]);
          setTotalResults(0);
        }
      })
      .catch((err) => {
        console.error('Search request failed:', err);
        setError('تعذر تحميل نتائج البحث. يرجى المحاولة مرة أخرى.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [queryParam, categoryParam, sortParam, priceParam, currentPage]);

  // تحديث معايير البحث في الـ URL
  const updateFilters = (newParams: Record<string, string | number>) => {
    const current = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === '' || val === 'all' || val === 1 && key === 'page') {
        current.delete(key);
      } else {
        current.set(key, String(val));
      }
    });
    // إعادة تعيين الصفحة إلى 1 عند تغيير أي فلتر باستثناء الصفحة نفسها
    if (!('page' in newParams)) {
      current.delete('page');
      setCurrentPage(1);
    }
    setSearchParams(current);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ q: inputVal.trim(), page: 1 });
  };

  const handleResetFilters = () => {
    setInputVal('');
    setSearchParams(new URLSearchParams());
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(queryParam || categoryParam || (sortParam && sortParam !== 'newest') || (priceParam && priceParam !== 'all'));

  return (
    <div className="search-page-wrapper">
      {/* 1. هيدر صفحة البحث وحقل البحث المتقدم */}
      <div className="search-page-hero">
        <div className="search-hero-content">
          <h1 className="search-page-title">
            <Search size={26} color="var(--primary)" />
            <span>محرك اكتشاف تطبيقات الويب</span>
          </h1>
          <p className="search-page-subtitle">
            ابحث بالاسم، الوصف، أو بالمعنى والوظيفة المطلوبة باللغتين العربية والإنجليزية
          </p>
        </div>

        {/* نموذج البحث الرئيسي داخل الصفحة */}
        <form onSubmit={handleSearchSubmit} className="search-page-input-form">
          <Search size={18} color="var(--text-muted)" className="search-page-input-icon" />
          <input
            type="text"
            placeholder="مثال: إدارة المصاريف، شطرنج، حاسبة، تواصل، ألعاب..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="search-page-text-input"
          />
          {inputVal && (
            <button
              type="button"
              onClick={() => {
                setInputVal('');
                updateFilters({ q: '' });
              }}
              className="search-input-clear-btn"
              title="مسح البحث"
            >
              <X size={15} />
            </button>
          )}
          <button type="submit" className="btn btn-primary search-submit-btn">
            بحث
          </button>
        </form>

        {/* إشعار الفهم الدلالي للبحث */}
        {detectedIntent && (
          <div className="semantic-intent-pill-row">
            <div className="intent-inline-badge">
              <Sparkles size={14} color="#f59e0b" />
              <span>فهمنا أنك تبحث عن:</span>
              <strong>{detectedIntent.intentLabel}</strong>
            </div>
            {!categoryParam && (
              <button
                type="button"
                onClick={() => updateFilters({ category: detectedIntent.categorySlug })}
                className="intent-apply-filter-btn"
              >
                تصفية حسب تصنيف {detectedIntent.categoryNameAr}
              </button>
            )}
          </div>
        )}

        {isSemanticFallback && (
          <div className="semantic-fallback-notice">
            <AlertCircle size={15} />
            <span>
              لم نجد تطابقاً لفظياً مباشراً، لذلك أظهرنا تطبيقات تصنيف «{detectedIntent?.categoryNameAr}» الأكثر صلة بمقصدك.
            </span>
          </div>
        )}
      </div>

      {/* 2. شريط الفلاتر والترتيب ونمط العرض */}
      <div className="search-filters-bar">
        <div className="filters-controls-row">
          {/* فلتر التصنيف */}
          <div className="filter-select-wrapper">
            <Folder size={14} color="var(--text-muted)" />
            <select
              value={categoryParam}
              onChange={(e) => updateFilters({ category: e.target.value, page: 1 })}
              className="filter-select-input"
              aria-label="تصفية حسب التصنيف"
            >
              <option value="">جميع التصنيفات</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name_ar || cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* فلتر الترتيب */}
          <div className="filter-select-wrapper">
            <ArrowUpDown size={14} color="var(--text-muted)" />
            <select
              value={sortParam}
              onChange={(e) => updateFilters({ sort: e.target.value, page: 1 })}
              className="filter-select-input"
              aria-label="ترتيب النتائج"
            >
              <option value="newest">الأحدث إضافة</option>
              <option value="popular">الأكثر شعبية وتثبيتاً</option>
              <option value="top_rated">الأعلى تقييماً</option>
            </select>
          </div>

          {/* فلتر السعر */}
          <div className="price-filter-toggle">
            <button
              type="button"
              onClick={() => updateFilters({ price: 'all' })}
              className={`price-pill-btn ${priceParam === 'all' ? 'active' : ''}`}
            >
              الكل
            </button>
            <button
              type="button"
              onClick={() => updateFilters({ price: 'free' })}
              className={`price-pill-btn ${priceParam === 'free' ? 'active' : ''}`}
            >
              مجاني
            </button>
          </div>

          {/* زر إعادة التعيين عند تفعيل فلاتر */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-outline btn-sm reset-filters-btn"
              title="إلغاء جميع الفلاتر"
            >
              <RotateCcw size={13} />
              <span>إعادة تعيين</span>
            </button>
          )}

          {/* محوّل نمط العرض: شبكي أو قائمة */}
          <div className="view-mode-toggle-group" style={{ marginRight: 'auto' }}>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              title="عرض شبكي"
              aria-label="عرض شبكي"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              title="عرض قائمة"
              aria-label="عرض قائمة"
            >
              <List size={15} />
            </button>
          </div>
        </div>

        {/* رأس عرض عدد النتائج وعبارة البحث */}
        <div className="search-results-summary-strip">
          <div className="summary-text-wrap">
            {queryParam ? (
              <span>
                نتائج البحث عن <strong>«{queryParam}»</strong>
              </span>
            ) : categoryParam ? (
              <span>
                تطبيقات تصنيف:{' '}
                <strong>
                  {categories.find((c) => c.slug === categoryParam)?.name_ar || categoryParam}
                </strong>
              </span>
            ) : (
              <span>جميع التطبيقات المتاحة</span>
            )}
            <span className="results-count-pill">{totalResults} تطبيق</span>
          </div>

          {/* كبسولات الفلاتر المفعلة مع إمكانية حذف كل فلتر */}
          <div className="active-filter-chips">
            {categoryParam && (
              <span className="filter-chip">
                <span>
                  التصنيف: {categories.find((c) => c.slug === categoryParam)?.name_ar || categoryParam}
                </span>
                <button
                  type="button"
                  onClick={() => updateFilters({ category: '' })}
                  className="chip-remove-btn"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {sortParam && sortParam !== 'newest' && (
              <span className="filter-chip">
                <span>الترتيب: {sortParam === 'popular' ? 'الأكثر شعبية' : 'الأعلى تقييماً'}</span>
                <button
                  type="button"
                  onClick={() => updateFilters({ sort: 'newest' })}
                  className="chip-remove-btn"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3. شبكة النتائج أو الحالات المختلفة */}
      {loading ? (
        <div className="search-loading-container">
          <div className="detail-loading-spinner" />
          <p>جاري البحث في مكتبة التطبيقات والتحقق من المعايير...</p>
        </div>
      ) : error ? (
        <div className="empty-state-box">
          <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 0.75rem' }} />
          <h4>حدث خطأ أثناء البحث</h4>
          <p>{error}</p>
          <button onClick={handleResetFilters} className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
            إعادة تعيين البحث
          </button>
        </div>
      ) : pwas.length === 0 ? (
        <div className="search-empty-state-card">
          <div className="empty-icon-bubble">
            <Search size={36} color="var(--primary)" />
          </div>
          <h2 className="empty-title">لم نجد أي تطبيقات تطابق بحثك</h2>
          <p className="empty-desc">
            لم نتمكن من العثور على نتائج تطابق <strong>«{queryParam}»</strong> مع الفلاتر الحالية.
          </p>

          <div className="empty-suggestions-box">
            <h4>نصائح للحصول على نتائج أفضل:</h4>
            <ul>
              <li>تأكد من كتابة الكلمات بشكل صحيح باللغة العربية أو الإنجليزية.</li>
              <li>استخدم كلمات أكثر عمومية مثل «ألعاب»، «مصاريف»، «أدوات»، «شطرنج».</li>
              <li>جرب إلغاء بعض الفلاتر المحددة لتوسيع نطاق البحث.</li>
            </ul>
          </div>

          <div className="empty-quick-categories">
            <span>أو تصفح أبرز التصنيفات:</span>
            <div className="quick-cat-buttons">
              {categories.slice(0, 5).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => updateFilters({ category: cat.slug, q: '' })}
                  className="btn btn-outline btn-sm"
                >
                  {cat.name_ar || cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className={viewMode === 'grid' ? 'newest-apps-grid' : 'newest-apps-list'}>
            {pwas.map((app) => (
              <PwaCard key={app.id} pwa={app} viewMode={viewMode} />
            ))}
          </div>

          {/* 4. عناصر الترقيم (Pagination) */}
          {totalPages > 1 && (
            <div className="search-pagination-bar" role="navigation" aria-label="أرقام الصفحات">
              <button
                type="button"
                onClick={() => updateFilters({ page: currentPage - 1 })}
                disabled={currentPage <= 1}
                className="pagination-arrow-btn"
                title="الصفحة السابقة"
              >
                <ChevronRight size={18} />
                <span>السابق</span>
              </button>

              <div className="pagination-numbers-group">
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  // عرض الصفحات القريبة فقط إذا كان العدد كبيراً
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    Math.abs(pageNum - currentPage) <= 1
                  ) {
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => updateFilters({ page: pageNum })}
                        className={`pagination-num-btn ${currentPage === pageNum ? 'active' : ''}`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                  if (pageNum === 2 && currentPage > 3) {
                    return <span key="dots-1" className="pagination-ellipsis">...</span>;
                  }
                  if (pageNum === totalPages - 1 && currentPage < totalPages - 2) {
                    return <span key="dots-2" className="pagination-ellipsis">...</span>;
                  }
                  return null;
                })}
              </div>

              <button
                type="button"
                onClick={() => updateFilters({ page: currentPage + 1 })}
                disabled={currentPage >= totalPages}
                className="pagination-arrow-btn"
                title="الصفحة التالية"
              >
                <span>التالي</span>
                <ChevronLeft size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
