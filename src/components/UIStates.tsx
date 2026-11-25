import React, { useState, useEffect } from 'react';
import { WifiOff, AlertCircle, RefreshCw, FolderOpen, CheckCircle2, X } from 'lucide-react';

/* =========================================================================
   1. بطاقة الهيكل العظمي للتحميل (Skeleton Loading Card)
   ========================================================================= */
export const SkeletonCard: React.FC<{ viewMode?: 'grid' | 'list' }> = ({ viewMode = 'grid' }) => {
  if (viewMode === 'list') {
    return (
      <div className="skeleton-card skeleton-list-mode" aria-hidden="true">
        <div className="skeleton-shimmer skeleton-icon-box" />
        <div className="skeleton-content-col">
          <div className="skeleton-shimmer skeleton-line skeleton-title-line" />
          <div className="skeleton-shimmer skeleton-line skeleton-desc-line" />
          <div className="skeleton-shimmer skeleton-line skeleton-badge-line" />
        </div>
      </div>
    );
  }

  return (
    <div className="skeleton-card skeleton-grid-mode" aria-hidden="true">
      <div className="skeleton-top-bar">
        <div className="skeleton-shimmer skeleton-line skeleton-pill-line" />
        <div className="skeleton-shimmer skeleton-circle-btn" />
      </div>
      <div className="skeleton-center-col">
        <div className="skeleton-shimmer skeleton-icon-box" />
        <div className="skeleton-shimmer skeleton-line skeleton-title-line" />
        <div className="skeleton-shimmer skeleton-line skeleton-desc-line" />
        <div className="skeleton-shimmer skeleton-line skeleton-desc-short" />
      </div>
      <div className="skeleton-footer-bar">
        <div className="skeleton-shimmer skeleton-line skeleton-stat-line" />
        <div className="skeleton-shimmer skeleton-line skeleton-stat-line" />
      </div>
    </div>
  );
};

/* =========================================================================
   2. شبكة التحميل بالهيكل العظمي (Skeleton Grid)
   ========================================================================= */
export const SkeletonGrid: React.FC<{ count?: number; viewMode?: 'grid' | 'list' }> = ({
  count = 6,
  viewMode = 'grid',
}) => {
  return (
    <div className={`skeleton-container-grid ${viewMode === 'list' ? 'list-layout' : 'grid-layout'}`}>
      {[...Array(count)].map((_, i) => (
        <SkeletonCard key={i} viewMode={viewMode} />
      ))}
    </div>
  );
};

/* =========================================================================
   3. حالة الفراغ الموحدة (Empty State Component)
   ========================================================================= */
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionLink?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionLink,
}) => {
  return (
    <div className="unified-empty-state-card" role="status" aria-live="polite">
      <div className="empty-state-icon-circle">
        {icon || <FolderOpen size={40} color="var(--primary)" />}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && (
        <div className="empty-state-action-wrap">
          {actionLink ? (
            <a href={actionLink} className="btn btn-primary btn-sm">
              {actionLabel}
            </a>
          ) : (
            <button type="button" onClick={onAction} className="btn btn-primary btn-sm">
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   4. حالة الخطأ الموحدة (Error State Component)
   ========================================================================= */
interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'تعذر تحميل البيانات',
  message = 'حدث خطأ غير متوقع أثناء الاتصال بالخادم. يرجى التحقق من اتصالك والمحاولة مجدداً.',
  onRetry,
}) => {
  return (
    <div className="unified-error-state-card" role="alert">
      <div className="error-state-icon-circle">
        <AlertCircle size={40} color="var(--danger, #ef4444)" />
      </div>
      <h3 className="error-state-title">{title}</h3>
      <p className="error-state-desc">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm">
          <RefreshCw size={14} />
          <span>إعادة المحاولة</span>
        </button>
      )}
    </div>
  );
};

/* =========================================================================
   5. شريط التنبيه عند انقطاع الإنترنت (Offline Detector Banner)
   ========================================================================= */
export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setDismissed(false);
    };
    const handleOffline = () => {
      setIsOffline(true);
      setDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline || dismissed) return null;

  return (
    <aside className="offline-floating-banner" role="alert" aria-live="assertive">
      <div className="offline-banner-content">
        <div className="offline-icon-badge">
          <WifiOff size={18} />
        </div>
        <div>
          <strong>أنت تتصفح في وضع عدم الاتصال (Offline)</strong>
          <p>
            لا تقلق، تطبيقات الويب التقدمية (PWA) المثبتة على جهازك تعمل معك بكفاءة تامة حتى بدون إنترنت!
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="offline-dismiss-btn"
        aria-label="إغلاق التنبيه"
        title="إغلاق"
      >
        <X size={16} />
      </button>
    </aside>
  );
};

/* =========================================================================
   6. التنبيه العائم للنجاح (Toast Notification)
   ========================================================================= */
interface ToastProps {
  message: string;
  onClose?: () => void;
  type?: 'success' | 'info' | 'error';
}

export const ToastNotification: React.FC<ToastProps> = ({
  message,
  onClose,
  type = 'success',
}) => {
  return (
    <div className={`unified-toast-pill ${type}`} role="status" aria-live="polite">
      {type === 'success' && <CheckCircle2 size={16} />}
      {type === 'error' && <AlertCircle size={16} />}
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="toast-close-btn"
          aria-label="إغلاق الإشعار"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

