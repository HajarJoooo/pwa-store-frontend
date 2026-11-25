import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Smartphone, Sparkles, Trash2 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { PwaCard } from '../components/PwaCard';
import { EmptyState } from '../components/UIStates';

export const FavoritesPage: React.FC = () => {
  const { favorites } = useFavorites();

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.45rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(236, 72, 153, 0.12)',
              color: '#ec4899',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Heart size={24} fill="#ec4899" />
          </div>
          <h1 style={{ fontSize: '1.95rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
            قائمة مفضلاتي
          </h1>
          <span
            style={{
              padding: '0.2rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              fontWeight: 800,
              fontSize: '0.82rem',
            }}
          >
            {favorites.length} تطبيق
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          التطبيقات التي قمت بتمييزها للرجوع إليها وتثبيتها بنقرة واحدة في أي وقت
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          icon={<Heart size={40} color="#ec4899" />}
          title="لم تقم بإضافة أي تطبيق للمفضلة بعد"
          description="اضغط على علامة القلب في أي بطاقة تطبيق داخل المتجر لحفظه هنا والوصول إليه بسرعة فائقة في أي وقت."
          actionLabel="تصفح متجر التطبيقات الآن"
          actionLink="/"
        />
      ) : (
        <div className="newest-apps-grid">
          {favorites.map((app) => (
            <PwaCard key={app.id} pwa={app} />
          ))}
        </div>
      )}
    </div>
  );
};
