import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import type { Category, ApiResponse } from '../types/api';
import { Compass, Folder, ChevronLeft } from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    apiClient
      .get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.data)) {
          setCategories(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Failed to load categories:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const fallbackCategories: Category[] = [
    { id: 1, name: 'Social', name_ar: 'تواصل اجتماعي', slug: 'social', description: 'تطبيقات المراسلة والشبكات الاجتماعية والمجتمعات الرقمية', sort_order: 1 },
    { id: 2, name: 'Games', name_ar: 'ألعاب', slug: 'games', description: 'ألعاب خفيفة وسريعة تلعبها مباشرة بدون تثبيت معقد', sort_order: 2 },
    { id: 3, name: 'Education', name_ar: 'تعليم', slug: 'education', description: 'تطبيقات تعليمية، دينية، ودورات برمجية تفاعلية', sort_order: 3 },
    { id: 4, name: 'Finance', name_ar: 'مالية', slug: 'finance', description: 'إدارة الميزانية، حاسبة الزكاة، وتتبع المصروفات', sort_order: 4 },
    { id: 5, name: 'Tools', name_ar: 'أدوات', slug: 'tools', description: 'أدوات يومية مساعدة مثل محولات الوحدات والعملات', sort_order: 5 },
    { id: 6, name: 'Health & Fitness', name_ar: 'صحة ولياقة', slug: 'health-fitness', description: 'تتبع النشاط البدني والمشي والصحة اليومية', sort_order: 6 },
    { id: 7, name: 'Shopping', name_ar: 'تسوق', slug: 'shopping', description: 'متاجر إلكترونية وعروض تسوق سريعة', sort_order: 7 },
    { id: 8, name: 'Productivity', name_ar: 'إنتاجية', slug: 'productivity', description: 'تنظيم الوقت، إدارة المهام، وزيادة التركيز', sort_order: 8 },
  ];

  const displayList = categories.length > 0 ? categories : fallbackCategories;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Compass size={28} color="var(--primary)" />
          <span>تصفح التصنيفات</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          استكشف تطبيقات الويب التقدمية مصنفة حسب اهتماماتك واحتياجاتك
        </p>
      </div>

      {loading && categories.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          جاري تحميل التصنيفات...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {displayList.map((cat) => (
            <div
              key={cat.id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s',
              }}
            >
              <div>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <Folder size={22} />
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  {cat.name_ar || cat.name}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {cat.description || 'تطبيقات وخدمات متنوعة ضمن هذا التصنيف'}
                </p>

                {cat.children && cat.children.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                    {cat.children.map((sub) => (
                      <span
                        key={sub.id}
                        style={{
                          fontSize: '0.75rem',
                          background: 'var(--bg-main)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {sub.name_ar || sub.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {cat.pwas_count !== undefined ? `${cat.pwas_count} تطبيق` : ''}
                </span>

                <Link
                  to={`/?category=${cat.slug}`}
                  className="btn btn-outline btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <span>استكشف</span>
                  <ChevronLeft size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
