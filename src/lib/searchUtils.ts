// مكتبة معالجة البحث الدلالي واللغوي والتطبيع العربي
import type { Category, PwaItem } from '../types/api';

/**
 * تطبيع الحروف العربية وإزالة التشكيل والمسافات الزائدة
 * للتعامل مع اختلافات الكتابة (أ، إ، آ -> ا / ة -> ه / ى -> ي)
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';

  return (
    text
      .toLowerCase()
      .trim()
      // إزالة التشكيل (الفتحة، الضمة، الكسرة، السكون، التنوين، الشدة)
      .replace(/[\u064B-\u065F\u0670]/g, '')
      // إزالة التطويل (الكشيدة)
      .replace(/ـ+/g, '')
      // توحيد الهمزات والألف
      .replace(/[أإآٱ]/g, 'ا')
      // توحيد التاء المربوطة والهاء
      .replace(/ة/g, 'ه')
      // توحيد الياء والألف المقصورة
      .replace(/ى/g, 'ي')
      // توحيد الأشكال الفارسية والأردية المشتركة
      .replace(/[\u0649\u064A\u06D2]/g, 'ي')
      .replace(/[\u0643\u06A9]/g, 'ك')
      // دمج المسافات المتعددة
      .replace(/\s+/g, ' ')
  );
}

/**
 * قاموس النوايا والبحث الدلالي (Semantic Intent Dictionary)
 * يربط الكلمات والمفاهيم الوظيفية بالتصنيفات والكلمات المفتاحية المرادفة
 */
export interface SemanticIntent {
  categorySlug: string;
  categoryNameAr: string;
  intentLabel: string;
  keywords: string[];
  expandedTerms: string[];
}

export const SEMANTIC_INTENTS: SemanticIntent[] = [
  {
    categorySlug: 'finance',
    categoryNameAr: 'مالية',
    intentLabel: 'تطبيقات إدارة المصاريف والميزانية والمالية',
    keywords: [
      'مصاريف',
      'مصروف',
      'ميزانية',
      'حسابات',
      'نقود',
      'فلوس',
      'راتب',
      'رواتب',
      'زكاة',
      'توفير',
      'فواتير',
      'محفظة',
      'ادارة مصاريف',
      'expense',
      'expenses',
      'budget',
      'money',
      'finance',
      'wallet',
    ],
    expandedTerms: ['مالية', 'ميزانية', 'finance', 'حساب', 'حاسبة'],
  },
  {
    categorySlug: 'games',
    categoryNameAr: 'ألعاب',
    intentLabel: 'الألعاب والتسلية والتحديات الذهنية',
    keywords: [
      'لعبة',
      'العاب',
      'تسلية',
      'شطرنج',
      'ذكاء',
      'الغاز',
      'تحدي',
      'تكتيك',
      'كوتشينة',
      'ورق',
      'game',
      'games',
      'play',
      'chess',
      'puzzle',
      'arcade',
    ],
    expandedTerms: ['ألعاب', 'games', 'شطرنج', 'تحدي'],
  },
  {
    categorySlug: 'social',
    categoryNameAr: 'تواصل اجتماعي',
    intentLabel: 'تطبيقات التواصل الاجتماعي والمحادثة والدردشة',
    keywords: [
      'تواصل',
      'محادثة',
      'شات',
      'مراسلة',
      'رسائل',
      'دردشة',
      'اصدقاء',
      'مجتمع',
      'منشورات',
      'social',
      'chat',
      'message',
      'messaging',
      'friends',
      'community',
    ],
    expandedTerms: ['تواصل', 'social', 'دردشة', 'محادثة'],
  },
  {
    categorySlug: 'education',
    categoryNameAr: 'تعليم',
    intentLabel: 'التعليم والدورات والكتب والتعلم الذاتي',
    keywords: [
      'تعليم',
      'مذاكرة',
      'دراسة',
      'كورس',
      'دورات',
      'لغات',
      'انجليزي',
      'كتب',
      'علم',
      'قران',
      'تفسير',
      'حديث',
      'education',
      'learn',
      'study',
      'course',
      'courses',
      'book',
      'quran',
    ],
    expandedTerms: ['تعليم', 'education', 'دراسة', 'تعلم'],
  },
  {
    categorySlug: 'health-fitness',
    categoryNameAr: 'صحة ولياقة',
    intentLabel: 'تطبيقات الصحة والرياضة واللياقة والتمارين',
    keywords: [
      'صحة',
      'لياقة',
      'تمارين',
      'رياضة',
      'مشي',
      'حمية',
      'رجيم',
      'دايت',
      'وزن',
      'سعرات',
      'ماء',
      'شرب ماء',
      'نوم',
      'health',
      'fitness',
      'workout',
      'diet',
      'water',
      'steps',
    ],
    expandedTerms: ['صحة', 'health', 'لياقة', 'تمارين'],
  },
  {
    categorySlug: 'tools',
    categoryNameAr: 'أدوات',
    intentLabel: 'الأدوات المساعدة والإنتاجية والمحولات اليومية',
    keywords: [
      'ادوات',
      'اداة',
      'انتاجية',
      'مهام',
      'تنظيم',
      'ملاحظات',
      'مفكرة',
      'تحويل',
      'محول',
      'حاسبة',
      'مؤقت',
      'ساعة',
      'tools',
      'tool',
      'productivity',
      'task',
      'tasks',
      'notes',
      'convert',
      'calculator',
    ],
    expandedTerms: ['أدوات', 'tools', 'إنتاجية', 'مهام'],
  },
  {
    categorySlug: 'shopping',
    categoryNameAr: 'تسوق',
    intentLabel: 'التسوق والمتاجر والعروض التجارية',
    keywords: [
      'تسوق',
      'متجر',
      'شراء',
      'عروض',
      'تخفيضات',
      'منتجات',
      'اسعار',
      'shopping',
      'store',
      'buy',
      'shop',
      'deals',
      'products',
    ],
    expandedTerms: ['تسوق', 'shopping', 'متجر'],
  },
];

/**
 * الكشف الدلالي عن قصد المستخدم من جملة البحث
 */
export function detectSemanticIntent(query: string): SemanticIntent | null {
  const normQuery = normalizeArabic(query);
  if (normQuery.length < 2) return null;

  for (const intent of SEMANTIC_INTENTS) {
    for (const kw of intent.keywords) {
      const normKw = normalizeArabic(kw);
      if (normQuery.includes(normKw) || normKw.includes(normQuery)) {
        return intent;
      }
    }
  }

  return null;
}

/**
 * حساب درجة المطابقة والتطابق الدلالي بين التطبيق واستعلام البحث
 */
export function scorePwaMatch(pwa: PwaItem, query: string, intent: SemanticIntent | null): number {
  const normQuery = normalizeArabic(query);
  const normName = normalizeArabic(pwa.name || '');
  const normDesc = normalizeArabic(pwa.short_description || '') + ' ' + normalizeArabic(pwa.description || '');
  const normCat = normalizeArabic(pwa.category?.name_ar || '') + ' ' + normalizeArabic(pwa.category?.name || '');

  let score = 0;

  // تطابق تام في الاسم
  if (normName === normQuery) score += 200;
  // الاسم يبدأ باستعلام البحث
  else if (normName.startsWith(normQuery)) score += 120;
  // الاسم يحتوي على استعلام البحث
  else if (normName.includes(normQuery)) score += 90;

  // تطابق مع التصنيف
  if (normCat.includes(normQuery)) score += 60;

  // تطابق مع الوصف
  if (normDesc.includes(normQuery)) score += 40;

  // تطابق مع القصد الدلالي
  if (intent) {
    if (pwa.category?.slug === intent.categorySlug) {
      score += 70;
    }
    for (const term of intent.expandedTerms) {
      const normTerm = normalizeArabic(term);
      if (normName.includes(normTerm) || normDesc.includes(normTerm)) {
        score += 30;
      }
    }
  }

  return score;
}

/* =========================================================================
   إدارة سجل عمليات البحث السابقة (Search History Manager)
   ========================================================================= */
const HISTORY_KEY = 'pwa_search_recent_history';
const MAX_HISTORY_ITEMS = 8;

export function getSearchHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSearchQuery(query: string): void {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return;

  try {
    const history = getSearchHistory().filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
    history.unshift(trimmed);
    const sliced = history.slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sliced));
  } catch (err) {
    console.warn('Failed to save search query to localStorage:', err);
  }
}

export function removeSearchQuery(queryToRemove: string): string[] {
  try {
    const history = getSearchHistory().filter((item) => item !== queryToRemove);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return history;
  } catch {
    return [];
  }
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (err) {
    console.warn('Failed to clear search history:', err);
  }
}

