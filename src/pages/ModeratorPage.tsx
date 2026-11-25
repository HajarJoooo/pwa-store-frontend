import React, { useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import type { PwaItem, ApiResponse } from '../types/api';
import { ShieldCheck, CheckCircle2, XCircle, Clock, ExternalLink, AlertCircle, RefreshCw } from 'lucide-react';

export const ModeratorPage: React.FC = () => {
  const [pendingApps, setPendingApps] = useState<PwaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchPending = () => {
    setLoading(true);
    apiClient
      .get<ApiResponse<PwaItem[]>>('/moderator/pwas/pending')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setPendingApps(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Moderator fetch error:', err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: number) => {
    setActionLoading(id);
    try {
      const res = await apiClient.post(`/moderator/pwas/${id}/approve`);
      if (res.data.success) {
        setMessage({ text: 'تمت الموافقة ونشر التطبيق فوراً في المتجر!', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== id));
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الموافقة', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId || !rejectReason.trim()) return;

    setActionLoading(rejectId);
    try {
      const res = await apiClient.post(`/moderator/pwas/${rejectId}/reject`, {
        reason: rejectReason.trim(),
      });
      if (res.data.success) {
        setMessage({ text: 'تم رفض التطبيق وإرسال السبب للمطور بنجاح.', type: 'success' });
        setPendingApps((prev) => prev.filter((app) => app.id !== rejectId));
        setRejectId(null);
        setRejectReason('');
      }
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'فشلت عملية الرفض', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={24} />
            </div>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 900 }}>بوابة الإشراف ومراجعة التطبيقات</h1>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>مراجعة وتدقيق تطبيقات الويب التقدمية المقدمة والموافقة على نشرها</p>
        </div>

        <button onClick={fetchPending} className="btn btn-outline btn-sm">
          <RefreshCw size={15} />
          <span>تحديث القائمة</span>
        </button>
      </div>

      {message && (
        <div style={{ background: message.type === 'success' ? '#ecfdf5' : '#fef2f2', border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`, color: message.type === 'success' ? '#065f46' : '#b91c1c', padding: '0.85rem 1.25rem', borderRadius: '14px', marginBottom: '1.75rem', fontWeight: 800 }}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>جاري جلب التطبيقات المعلقة...</div>
      ) : pendingApps.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4.5rem 2rem', background: 'var(--bg-card)', border: '1.5px dashed var(--border)', borderRadius: '24px' }}>
          <CheckCircle2 size={52} color="var(--success)" style={{ margin: '0 auto 1.25rem' }} />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>لا توجد تطبيقات بانتظار المراجعة حالياً</h2>
          <p style={{ color: 'var(--text-muted)' }}>جميع التطبيقات المقدمة تمت مراجعتها والبت فيها.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {pendingApps.map((app) => (
            <div key={app.id} style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border)', borderRadius: '20px', padding: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1, minWidth: '280px' }}>
                <img
                  src={app.icon_url || `https://placehold.co/100x100/6366f1/white?text=${encodeURIComponent(app.name.substring(0, 2))}`}
                  alt={app.name}
                  style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{app.name}</h3>
                    <span style={{ fontSize: '0.75rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontWeight: 800 }}>
                      {app.category?.name_ar || 'تصنيف'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.35rem 0' }}>{app.short_description}</p>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700 }}>
                    <a href={app.start_url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ExternalLink size={13} /> فحص الرابط المباشر
                    </a>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => handleApprove(app.id)}
                  disabled={actionLoading === app.id}
                  className="btn btn-primary btn-sm"
                  style={{ background: 'var(--success)', borderColor: 'transparent' }}
                >
                  <CheckCircle2 size={16} />
                  <span>{actionLoading === app.id ? 'جاري القبول...' : 'قبول ونشر'}</span>
                </button>

                <button
                  onClick={() => { setRejectId(app.id); setRejectReason(''); }}
                  disabled={actionLoading === app.id}
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--danger)', borderColor: '#fca5a5' }}
                >
                  <XCircle size={16} />
                  <span>رفض التطبيق</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة إدخال سبب الرفض */}
      {rejectId && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>رفض تطبيق الـ PWA</h2>
              <button onClick={() => setRejectId(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleReject}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">سبب الرفض (ليظهر للمطور في لوحته):</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="وضح للمطور سبب الرفض لتصحيحه (مثلاً: الرابط لا يدعم HTTPS أو ملف المانيفست غير صالح)..."
                    className="form-textarea"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setRejectId(null)} className="btn btn-outline btn-sm">إلغاء</button>
                <button type="submit" disabled={actionLoading === rejectId} className="btn btn-primary btn-sm" style={{ background: 'var(--danger)' }}>
                  تأكيد الرفض
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

