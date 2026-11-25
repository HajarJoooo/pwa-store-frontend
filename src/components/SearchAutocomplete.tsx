import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { PwaItem, ApiResponse, Category } from '../types/api';
import {
  Search,
  Clock,
  Trash2,
  X,
  Sparkles,
  ArrowLeft,
  Layers,
  ChevronLeft,
  ExternalLink,
} from 'lucide-react';
import {
  normalizeArabic,
  detectSemanticIntent,
  scorePwaMatch,
  getSearchHistory,
  removeSearchQuery,
  clearSearchHistory,
  saveSearchQuery,
  type SemanticIntent,
} from '../lib/searchUtils';

interface SearchAutocompleteProps {
  query: string;
  isOpen: boolean;
  onQueryChange: (q: string) => void;
  onClose: () => void;
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  query,
  isOpen,
  onQueryChange,
  onClose,
}) => {
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [history, setHistory] = useState<string[]>([]);
  const [results, setResults] = useState<PwaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [semanticIntent, setSemanticIntent] = useState<SemanticIntent | null>(null);

  // تخزين مؤقت لطلبات البحث (In-Memory Search Cache)
  const searchCacheRef = useRef<Record<string, PwaItem[]>>({});

  // تصنيفات شائعة للاقتراح السريع
  const popularCategories = [
    { label: 'ألعاب وذكاء', slug: 'games', query: 'ألعاب' },
    { label: 'إدارة المصاريف والمالية', slug: 'finance', query: 'مصاريف' },
    { label: 'أدوات يومية', slug: 'tools', query: 'أدوات' },
    { label: 'تواصل ومحادثة', slug: 'social', query: 'تواصل' },
    { label: 'تعليم ولغات', slug: 'education', query: 'تعليم' },
  ];

  // تحميل سجل البحث عند الفتح
  useEffect(() => {
    if (isOpen) {
      setHistory(getSearchHistory());
    }
  }, [isOpen]);

  // البحث المباشر مع Debouncing (250ms)
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSemanticIntent(null);
      setLoading(false);
      return;
    }

    // الكشف الدلالي الفوري
    const detected = detectSemanticIntent(trimmed);
    setSemanticIntent(detected);

    const normKey = normalizeArabic(trimmed);

    // التحقق من وجود نتائج في الكاش
    if (searchCacheRef.current[normKey]) {
      setResults(searchCacheRef.current[normKey]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timeoutId = setTimeout(() => {
      // إرسال الطلب للـ API مع دعم البحث والكلمات الدلالية
      const params: Record<string, any> = {
        search: trimmed,
        per_page: 8,
      };

      apiClient
        .get<ApiResponse<PwaItem[]>>('/pwas', { params })
        .then((res) => {
          if (res.data.success && Array.isArray(res.data.data)) {
            let fetched = res.data.data;

            // إذا لم توجد نتائج مباشرة وكان هناك قصد دلالي (مثل "إدارة المصاريف")
            // نقوم بجلب تطبيقات ذلك التصنيف لتقديم نتائج ذات صلة للمستخدم!
            if (fetched.length === 0 && detected) {
              apiClient
                .get<ApiResponse<PwaItem[]>>('/pwas', {
                  params: { category: detected.categorySlug, per_page: 6 },
                })
                .then((catRes) => {
                  if (catRes.data.success && Array.isArray(catRes.data.data)) {
                    const sortedCatItems = catRes.data.data.sort(
                      (a, b) => scorePwaMatch(b, trimmed, detected) - scorePwaMatch(a, trimmed, detected)
                    );
                    searchCacheRef.current[normKey] = sortedCatItems;
                    setResults(sortedCatItems);
                  }
                })
                .catch(() => {});
            } else {
              // ترتيب النتائج حسب المطابقة الدلالية
              fetched = fetched.sort(
                (a, b) => scorePwaMatch(b, trimmed, detected) - scorePwaMatch(a, trimmed, detected)
              );
              searchCacheRef.current[normKey] = fetched;
              setResults(fetched);
            }
          }
        })
        .catch((err) => {
          console.warn('Autocomplete fetch failed:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [query]);

  // إغلاق عند الضغط خارج العنصر
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectHistory = (item: string) => {
    onQueryChange(item);
    saveSearchQuery(item);
    onClose();
    navigate(`/search?q=${encodeURIComponent(item)}`);
  };

  const handleRemoveHistoryItem = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    const updated = removeSearchQuery(item);
    setHistory(updated);
  };

  const handleClearAllHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearSearchHistory();
    setHistory([]);
  };

  const handleViewAllResults = () => {
    const trimmed = query.trim();
    if (trimmed) {
      saveSearchQuery(trimmed);
      onClose();
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSelectCategoryIntent = (catSlug: string, label: string) => {
    saveSearchQuery(query || label);
    onClose();
    navigate(`/search?category=${encodeURIComponent(catSlug)}&q=${encodeURIComponent(query || label)}`);
  };

  const isQueryEmpty = !query.trim();

  return (
    <div ref={dropdownRef} className="search-autocomplete-dropdown" role="listbox">
      {/* 1. حالة حقل البحث الفارغ: إظهار سجل البحث والتصنيفات المقترحة */}
      {isQueryEmpty && (
        <div className="autocomplete-empty-prompt">
          {history.length > 0 && (
            <div className="autocomplete-section">
              <div className="autocomplete-section-title-row">
                <span className="section-heading">
                  <Clock size={14} color="var(--primary)" />
                  <span>عمليات البحث الأخيرة</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearAllHistory}
                  className="clear-history-text-btn"
                >
                  مسح الكل
                </button>
              </div>

              <div className="recent-history-list">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className="recent-history-item"
                    onClick={() => handleSelectHistory(item)}
                  >
                    <div className="history-text-wrap">
                      <Clock size={13} color="var(--text-muted)" />
                      <span>{item}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveHistoryItem(e, item)}
                      className="remove-history-btn"
                      title="حذف من السجل"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* التصنيفات الشائعة للبحث السريع */}
          <div className="autocomplete-section" style={{ marginTop: history.length ? '0.85rem' : '0' }}>
            <span className="section-heading" style={{ marginBottom: '0.5rem', display: 'flex' }}>
              <Sparkles size={14} color="#f59e0b" />
              <span>اقتراحات شائعة</span>
            </span>
            <div className="popular-search-pills">
              {popularCategories.map((cat, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectCategoryIntent(cat.slug, cat.query)}
                  className="quick-search-pill"
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. حالة وجود نص بحث: الكشف الدلالي + التطبيقات المطابقة */}
      {!isQueryEmpty && (
        <div className="autocomplete-live-results">
          {/* شريط الإدراك الدلالي (Semantic Intent Banner) */}
          {semanticIntent && (
            <div
              className="semantic-intent-banner"
              onClick={() => handleSelectCategoryIntent(semanticIntent.categorySlug, semanticIntent.categoryNameAr)}
            >
              <div className="intent-badge-icon">
                <Sparkles size={14} />
              </div>
              <div className="intent-text-wrap">
                <span className="intent-label">البحث الدلالي الذكي:</span>
                <strong className="intent-target">{semanticIntent.intentLabel}</strong>
              </div>
              <ChevronLeft size={14} className="intent-arrow" />
            </div>
          )}

          {/* حالة التحميل المؤقتة */}
          {loading && (
            <div className="autocomplete-loading-row">
              <div className="spinner-micro" />
              <span>جاري البحث الذكي...</span>
            </div>
          )}

          {/* قائمة التطبيقات المقترحة أثناء الكتابة */}
          {!loading && results.length > 0 && (
            <div className="suggested-apps-list">
              <span className="section-heading" style={{ padding: '0.45rem 0.75rem 0.25rem' }}>
                تطبيقات مقترحة ({results.length})
              </span>

              {results.slice(0, 5).map((app) => (
                <Link
                  key={app.id}
                  to={`/pwas/${app.slug}`}
                  onClick={() => {
                    saveSearchQuery(query);
                    onClose();
                  }}
                  className="suggested-app-item"
                >
                  <img
                    src={app.icon_url || '/logo-icon.png'}
                    alt={app.name}
                    className="suggested-app-icon"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/logo-icon.png';
                    }}
                  />
                  <div className="suggested-app-info">
                    <strong className="suggested-app-name">{app.name}</strong>
                    <span className="suggested-app-desc">{app.short_description || app.category?.name_ar}</span>
                  </div>
                  <span className="suggested-app-category">
                    {app.category?.name_ar || 'أدوات'}
                  </span>
                </Link>
              ))}

              {/* زر عرض كافة النتائج */}
              <button
                type="button"
                onClick={handleViewAllResults}
                className="view-all-results-btn"
              >
                <span>عرض جميع النتائج لـ «{query}»</span>
                <ArrowLeft size={14} />
              </button>
            </div>
          )}

          {/* حالة عدم وجود نتائج */}
          {!loading && results.length === 0 && (
            <div className="autocomplete-no-results">
              <p>لم نجد تطبيقات مطابقة لـ <strong>«{query}»</strong></p>
              <span className="no-res-hint">
                جرب البحث باستخدام كلمات عامة مثل: <em>شطرنج، مصاريف، أدوات، تواصل، ألعاب</em>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
