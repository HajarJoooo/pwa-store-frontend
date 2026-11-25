import React, { useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import type { PwaItem, ApiResponse } from '../types/api';
import { PwaCard } from '../components/PwaCard';
import { Bookmark, Sparkles } from 'lucide-react';
import { SkeletonGrid, EmptyState } from '../components/UIStates';

export const MyInstallationsPage: React.FC = () => {
  const [installedPwas, setInstalledPwas] = useState<PwaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    apiClient
      .get<ApiResponse<any>>('/me/installations')
      .then((res) => {
        if (res.data.success) {
          const raw = res.data.data;
          if (Array.isArray(raw)) {
            const items = raw.map((item: any) => (item.pwa ? item.pwa : item));
            setInstalledPwas(items);
          }
        }
      })
      .catch((err) => {
        console.error('Error fetching installations:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Bookmark size={28} color="var(--primary)" />
          <span>تطبيقاتي المثبتة</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          جميع تطبيقات الويب التقدمية التي قمت بتثبيتها والوصول السريع إليها
        </p>
      </div>

      {loading ? (
        <SkeletonGrid count={4} viewMode="grid" />
      ) : installedPwas.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={40} color="var(--primary)" />}
          title="لم تقم بتثبيت أي تطبيق حتى الآن"
          description="تصفح المتجر واضغط على زر 'تثبيت في المتجر' لحفظ تطبيقاتك هنا والوصول إليها بنقرة واحدة."
          actionLabel="تصفح متجر التطبيقات"
          actionLink="/"
        />
      ) : (
        <div className="newest-apps-grid">
          {installedPwas.map((pwa) => (
            <PwaCard key={pwa.id} pwa={pwa} />
          ))}
        </div>
      )}
    </div>
  );
};
