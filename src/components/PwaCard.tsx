import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { PwaItem } from '../types/api';
import { Star, Download, Heart, ArrowLeft, Zap, Smartphone } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

export interface PwaCardProps {
  pwa: PwaItem;
  viewMode?: 'grid' | 'list';
}

export const PwaCard: React.FC<PwaCardProps> = ({ pwa, viewMode = 'grid' }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const favorite = isFavorite(pwa.id);

  // توليد أيقونة افتراضية هادئة بنمط الهوية الرسمية عند عدم توفر صورة
  const initialLetters = (pwa.name || 'PW').substring(0, 2);
  const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="%232563eb"/><text x="50%" y="54%" font-family="sans-serif" font-weight="bold" font-size="22" fill="%23ffffff" dominant-baseline="middle" text-anchor="middle">${encodeURIComponent(initialLetters)}</text></svg>`;

  const ratingNum = typeof pwa.rating_average === 'string' ? parseFloat(pwa.rating_average) : (pwa.rating_average || 0);
  const hasRealRating = !isNaN(ratingNum) && ratingNum > 0;
  const hasRealReviews = typeof pwa.review_count === 'number' && pwa.review_count > 0;
  const hasRealInstalls = typeof pwa.install_count === 'number' && pwa.install_count > 0;

  const handleCardClick = (e: React.MouseEvent) => {
    // منع الانتقال إذا تم الضغط على زر المفضلة أو أي زر تفاعلي
    if ((e.target as HTMLElement).closest('.fav-toggle-btn') || (e.target as HTMLElement).closest('button')) {
      return;
    }
    navigate(`/pwas/${pwa.slug}`);
  };

  const handleFavClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(pwa);
  };

  /* =========================================================================
     نمط العرض الأفقي: List View
     ========================================================================= */
  if (viewMode === 'list') {
    return (
      <article
        className="app-card-item app-card-list-mode"
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') navigate(`/pwas/${pwa.slug}`);
        }}
      >
        {/* الأيقونة */}
        <div className="card-icon-wrapper">
          <img
            src={pwa.icon_url || fallbackSvg}
            alt={pwa.name}
            className="app-icon-img"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = fallbackSvg;
            }}
          />
        </div>

        {/* معلومات التطبيق الرئيسية */}
        <div className="card-content-area">
          <div className="card-header-line">
            <h3 className="app-card-title">
              <Link to={`/pwas/${pwa.slug}`} onClick={(e) => e.stopPropagation()}>
                {pwa.name}
              </Link>
            </h3>

            <div className="card-badges-group">
              <span className="card-badge category-badge">
                {pwa.category?.name_ar || pwa.category?.name || 'عام'}
              </span>
              <span className="card-badge price-badge free">مجاني</span>
            </div>
          </div>

          <p className="app-card-description">
            {pwa.short_description || 'تطبيق ويب تقدمي خفيف وسريع يعمل على مختلف الأجهزة.'}
          </p>

          {/* شريط الإحصائيات الحقيقية فقط */}
          <div className="card-metrics-strip">
            {hasRealRating ? (
              <div className="metric-pill rating-metric">
                <Star size={13} fill="#f59e0b" color="#f59e0b" />
                <span className="metric-val">{ratingNum.toFixed(1)}</span>
                {hasRealReviews && <span className="metric-sub">({pwa.review_count})</span>}
              </div>
            ) : (
              <span className="metric-pill new-badge">جديد</span>
            )}

            {hasRealInstalls && (
              <div className="metric-pill install-metric">
                <Download size={13} />
                <span>{pwa.install_count} تثبيت</span>
              </div>
            )}

            <div className="metric-pill tech-pwa-metric">
              <Zap size={12} color="#10b981" />
              <span>PWA فوري</span>
            </div>
          </div>
        </div>

        {/* الإجراءات السريعة */}
        <div className="card-actions-area">
          <button
            type="button"
            onClick={handleFavClick}
            className={`fav-toggle-btn ${favorite ? 'is-favorite' : ''}`}
            title={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
            aria-label={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          >
            <Heart size={16} fill={favorite ? '#ec4899' : 'none'} color={favorite ? '#ec4899' : 'currentColor'} />
          </button>

          <Link
            to={`/pwas/${pwa.slug}`}
            className="btn btn-outline btn-sm card-view-btn"
            onClick={(e) => e.stopPropagation()}
          >
            <span>التفاصيل</span>
            <ArrowLeft size={14} />
          </Link>
        </div>
      </article>
    );
  }

  /* =========================================================================
     نمط العرض الشبكي: Grid View (الافتراضي)
     ========================================================================= */
  return (
    <article
      className="app-card-item app-card-grid-mode"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/pwas/${pwa.slug}`);
      }}
    >
      {/* الصف العلوي للبطاقة: التصنيف وزر المفضلة */}
      <div className="card-top-bar">
        <span className="card-badge category-badge">
          {pwa.category?.name_ar || pwa.category?.name || 'عام'}
        </span>

        <button
          type="button"
          onClick={handleFavClick}
          className={`fav-toggle-btn ${favorite ? 'is-favorite' : ''}`}
          title={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          aria-label={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
        >
          <Heart size={16} fill={favorite ? '#ec4899' : 'none'} color={favorite ? '#ec4899' : 'currentColor'} />
        </button>
      </div>

      {/* المنتصف: أيقونة التطبيق واسمه والوصف */}
      <div className="card-center-body">
        <div className="card-icon-wrapper">
          <img
            src={pwa.icon_url || fallbackSvg}
            alt={pwa.name}
            className="app-icon-img"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = fallbackSvg;
            }}
          />
        </div>

        <h3 className="app-card-title">
          <Link to={`/pwas/${pwa.slug}`} onClick={(e) => e.stopPropagation()}>
            {pwa.name}
          </Link>
        </h3>

        <p className="app-card-description">
          {pwa.short_description || 'تطبيق ويب تقدمي خفيف وسريع يعمل على مختلف الأجهزة.'}
        </p>
      </div>

      {/* شريط الإحصائيات: التقييم الحقيقي، عدد التثبيتات، حالة السعر */}
      <div className="card-footer-metrics">
        <div className="metrics-group-left">
          {hasRealRating ? (
            <div className="metric-pill rating-metric">
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              <span className="metric-val">{ratingNum.toFixed(1)}</span>
              {hasRealReviews && <span className="metric-sub">({pwa.review_count})</span>}
            </div>
          ) : (
            <span className="metric-pill new-badge">جديد</span>
          )}

          {hasRealInstalls && (
            <div className="metric-pill install-metric">
              <Download size={12} />
              <span>{pwa.install_count}</span>
            </div>
          )}
        </div>

        <span className="card-badge price-badge free">مجاني</span>
      </div>

      {/* شريط أزرار الإجراء: عرض التفاصيل والتثبيت */}
      <div className="card-action-bar">
        <Link
          to={`/pwas/${pwa.slug}`}
          className="btn btn-outline btn-sm card-view-btn"
          onClick={(e) => e.stopPropagation()}
        >
          <span>التفاصيل</span>
        </Link>

        <Link
          to={`/pwas/${pwa.slug}`}
          className="btn btn-primary btn-sm card-install-btn"
          onClick={(e) => e.stopPropagation()}
        >
          <Smartphone size={14} />
          <span>تثبيت</span>
        </Link>
      </div>
    </article>
  );
};
